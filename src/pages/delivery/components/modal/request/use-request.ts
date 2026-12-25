import type { DeliveryRejectionReasonType } from '@/api/generated/api';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';

import { toast } from '@/components/snackbar';
import { useTranslate } from '@/locales';

import { useAssignDeliveryOrderItemPieces } from '@/domains/delivery/hooks/useAssignDeliveryOrderItemPieces';
import { useHandoverDeliveryOrder } from '@/domains/delivery/hooks/useHandoverDeliveryOrder';
import { useIssueDeliveryOrderOtp } from '@/domains/delivery/hooks/useIssueDeliveryOrderOtp';
import { useRejectDeliveryOrder } from '@/domains/delivery/hooks/useRejectDeliveryOrder';
import { useUnassignDeliveryOrderPieces } from '@/domains/delivery/hooks/useUnassignDeliveryOrderPieces';
import type {
  MappedDeliveryOrderDetail,
  MappedDeliveryOrderPiece,
} from '@/domains/delivery/mappers/delivery-order-detail.mapper';
import type { DeliveryRequestMode } from '@/pages/delivery';
import { defaultValues, type FormValues, getFormSchema, PRE_ASSIGNED_PIECE } from './schema';

// ─────────────────────────────────────────────────────────────────────────────
// All form/state logic for the delivery-detail modal, kept out of the view.
//
// `open` re-seeds the serial inputs from the request detail whenever the modal
// is (re)opened; `mode` decides whether the serials are editable and validated.
//
// Beyond the form this drives a three-step flow, one dialog visible at a time:
//
//   form ──assign──▶ otp ──handover──▶ closed     (تحویل)
//     └──────────────▶ reject ──reject──▶ closed  (رد درخواست)
//
// API errors are not toasted here — the axios response interceptor is the
// single source of those (see `src/api/client/axios.ts`). The catches below
// only keep a failed call from advancing the step.
// ─────────────────────────────────────────────────────────────────────────────

/** Which of the stacked dialogs is currently on screen. */
export type RequestStep = 'form' | 'otp' | 'reject';

/** Joins the watched serials into one memo key; NUL cannot occur in a serial. */
const SERIAL_SEP = '\u0000';

/** Shared empty list, so a detail-less render doesn't re-seed the form. */
const EMPTY_PIECES: MappedDeliveryOrderPiece[] = [];

export type RejectPayload = {
  rejection_reason_type: DeliveryRejectionReasonType;
  reason_note?: string | null;
};

export function useRequest({
  open,
  mode,
  detail,
  onClose,
}: {
  open: boolean;
  mode: DeliveryRequestMode;
  detail?: MappedDeliveryOrderDetail;
  onClose: () => void;
}) {
  const { t } = useTranslate('common');
  const { t: m } = useTranslate('messages');

  const editable = mode === 'EDIT';
  const orderId = detail?.id;

  const [step, setStep] = useState<RequestStep>('form');
  const [otp, setOtp] = useState<{ nonce: string; expiresIn: number } | null>(null);

  // One physical piece per serial input — the mapper already expanded the
  // line items, so this is a stable reference for as long as the query data is.
  const pieces = detail?.pieces ?? EMPTY_PIECES;

  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t, editable) as any),
    defaultValues,
    mode: 'onSubmit',
  });

  const { fields } = useFieldArray({
    control: methods.control,
    name: 'pieces',
  });

  const watchedPieces = useWatch({ control: methods.control, name: 'pieces' });

  // Every row watches this to hide serials taken elsewhere, so it has to keep a
  // stable identity between keystrokes that don't actually change any serial —
  // `useWatch` hands back a fresh array on every render.
  // Rows are positional, so the round-trip has to preserve length.
  const rowCount = watchedPieces?.length ?? 0;
  const serialsKey = (watchedPieces ?? []).map((row) => row?.serial ?? '').join(SERIAL_SEP);
  const allSerials = useMemo(
    () => (rowCount ? serialsKey.split(SERIAL_SEP) : []),
    [serialsKey, rowCount]
  );

  /** Whether the previous render already had the modal open — see below. */
  const wasOpen = useRef(false);

  // Seeding the serial inputs from the detail, in two cases that have to be
  // told apart:
  //
  //   the modal (re)opened → seed the form AND drop any half-finished flow from
  //                          a previous visit.
  //   `pieces` changed     → seed only, and only while the form is the step on
  //                          screen.
  //
  // That second guard is what keeps the OTP dialog up: submitting assigns the
  // serials, which invalidates the order, and the refetch hands back a fresh
  // `pieces` array a moment after the OTP has been issued. Without it this
  // effect would fire on top of the open OTP dialog and drop the admin back
  // onto the form, losing the nonce.
  useEffect(() => {
    if (!open) {
      wasOpen.current = false;
      return;
    }

    const isReopening = !wasOpen.current;
    wasOpen.current = true;

    if (isReopening) {
      setStep('form');
      setOtp(null);
    } else if (step !== 'form') {
      return;
    }

    methods.reset({
      pieces: pieces.map(({ serial_number: serial }) => ({
        serial,
        // Already-assigned serials are not assignable any more, so they never
        // appear in the suggestions that would otherwise validate them.
        pieceId: serial ? PRE_ASSIGNED_PIECE : null,
      })),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, pieces]);

  // ── Mutations ──────────────────────────────────────────────────────────────
  const { mutateAsync: assignPieces, isPending: assigning } = useAssignDeliveryOrderItemPieces();
  const { mutateAsync: unassignPieces, isPending: unassigning } = useUnassignDeliveryOrderPieces();
  const { mutateAsync: issueOtp, isPending: issuingOtp } = useIssueDeliveryOrderOtp();
  const { mutateAsync: handover, isPending: handingOver } = useHandoverDeliveryOrder();
  const { mutateAsync: rejectOrder, isPending: rejecting } = useRejectDeliveryOrder();

  const closeAll = () => {
    setStep('form');
    setOtp(null);
    onClose();
  };

  const requestOtp = async () => {
    if (!orderId) return;

    const { nonce_code, expires_in } = await issueOtp({
      orderUuid: orderId,
      data: { action: 'HANDOVER' },
    });

    setOtp({ nonce: nonce_code, expiresIn: expires_in });
    setStep('otp');
    toast.success(m('delivery.otp-sent'));
  };

  // ── Step 1: sync the serials, then hand off to the OTP dialog ──────────────
  //
  // Rows are positional (one per piece), so a row is compared against the serial
  // that piece arrived with:
  //   nothing arrived changed → only the newly typed serials are assigned;
  //                             re-posting an untouched one would ask the
  //                             backend to assign a piece that is already
  //                             assigned.
  //   an arrived one changed  → unassign is order-wide (no per-item or
  //                             per-serial variant), so the order is cleared
  //                             and every serial on the form assigned again.
  const onValid = async ({ pieces: rows }: FormValues) => {
    if (!orderId) return;

    const assigned = pieces.map(({ serial_number }) => serial_number);
    const current = rows.map(({ serial }) => serial);

    const replacesAssigned = assigned.some(
      (serial, index) => !!serial && current[index] !== serial
    );

    const toAssign = replacesAssigned
      ? current.filter(Boolean)
      : current.filter((serial, index) => serial && serial !== assigned[index]);

    try {
      if (replacesAssigned) {
        await unassignPieces({ orderUuid: orderId });
      }

      if (toAssign.length) {
        await assignPieces({ orderUuid: orderId, data: { serial_numbers: toAssign } });
      }

      await requestOtp();
    } catch {
      // Interceptor has already surfaced the error; stay on the form.
    }
  };

  // A serial that is missing *or* never matched a real piece lands here.
  const onInvalid = () => toast.error(m('delivery.serials-incomplete'));

  // ── Step 2: confirm the OTP and close the order out ────────────────────────
  const onConfirmOtp = async (otpCode: string) => {
    if (!orderId || !otp) return;

    try {
      await handover({
        orderUuid: orderId,
        data: { otp_code: otpCode, nonce_code: otp.nonce },
      });
      toast.success(m('delivery.handover-success'));
      closeAll();
    } catch {
      // Wrong or expired code — keep the dialog open so it can be retried.
    }
  };

  const onResendOtp = async () => {
    try {
      await requestOtp();
    } catch {
      // Interceptor toasts; the existing nonce stays usable until it expires.
    }
  };

  // ── Rejection ──────────────────────────────────────────────────────────────
  const onReject = () => setStep('reject');

  const onConfirmReject = async ({ rejection_reason_type, reason_note }: RejectPayload) => {
    if (!orderId) return;

    try {
      await rejectOrder({
        orderUuid: orderId,
        data: {
          rejection_reason_type,
          reason_note: reason_note || null,
        },
      });
      toast.success(m('delivery.reject-success'));
      closeAll();
    } catch {
      // Interceptor toasts; leave the reject dialog open.
    }
  };

  return {
    t,
    methods,
    editable,
    step,
    otp,
    // Pair each RHF field id with its display piece so rows stay index-stable.
    // `piece` can be missing for one render while a refetch shortens the list
    // before the form has been re-seeded, so the view treats it as optional.
    rows: fields.map((field, index) => ({
      field,
      piece: pieces[index] as MappedDeliveryOrderPiece | undefined,
      index,
    })),
    /** Serials currently in the form, so a row can hide the ones taken elsewhere. */
    allSerials,
    isSubmitting: assigning || unassigning || issuingOtp,
    isConfirmingOtp: handingOver,
    isResendingOtp: issuingOtp,
    isRejecting: rejecting,
    onSubmit: methods.handleSubmit(onValid, onInvalid),
    onConfirmOtp,
    onResendOtp,
    onReject,
    onConfirmReject,
    onBackToForm: () => setStep('form'),
    closeAll,
  };
}
