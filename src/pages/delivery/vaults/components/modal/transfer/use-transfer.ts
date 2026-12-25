import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';

import { toast } from '@/components/snackbar';
import { useTranslate } from '@/locales';

import { useMetalPrecision } from '@/domains/currencies/hooks/useMetalPrecision';
import { useAddVaultTransferItems } from '@/domains/delivery/hooks/useAddVaultTransferItems';
import { useCancelVaultTransfer } from '@/domains/delivery/hooks/useCancelVaultTransfer';
import { useCreateVaultTransfer } from '@/domains/delivery/hooks/useCreateVaultTransfer';
import { useDispatchVaultTransfer } from '@/domains/delivery/hooks/useDispatchVaultTransfer';
import { useRemoveVaultTransferItem } from '@/domains/delivery/hooks/useRemoveVaultTransferItem';
import { useVaultsList } from '@/domains/delivery/hooks/useVaultsList';
import { useVaultTransfer } from '@/domains/delivery/hooks/useVaultTransfer';
import {
  totalPieceFigures,
  type MappedPhysicalPiece,
} from '@/domains/delivery/mappers/search-physical-pieces.mapper';
import type { MappedVaultTransferItem } from '@/domains/delivery/mappers/vault-transfer-detail.mapper';
import { mapCreateVaultTransferInput } from '@/domains/delivery/mappers/create-vault-transfer.mapper';
import { defaultValues, type FormValues, getFormSchema } from './schema';

// ─────────────────────────────────────────────────────────────────────────────
// All form/state logic for the transfer-between-vaults flow, kept out of the
// views. Three dialogs, one visible at a time:
//
//   form ──create──▶ pieces ──add items──▶ confirm ──dispatch──▶ closed
//                      ◀──back──             ◀──back──
//
// The transfer record is created when the form is submitted (the piece and
// confirm steps operate on it), so abandoning the flow cancels the pending
// draft rather than leaving it behind. API errors are not toasted here — the
// axios response interceptor is the single source of those; catches below only
// keep a failed call from advancing the step.
// ─────────────────────────────────────────────────────────────────────────────

/** Which of the stacked dialogs is currently on screen. */
export type TransferStep = 'form' | 'pieces' | 'confirm';

export function useTransfer({
  open,
  onClose,
  source_vault_id,
}: {
  open: boolean;
  onClose: () => void;
  source_vault_id?: string;
}) {
  const { t } = useTranslate('common');
  const { t: m } = useTranslate('messages');
  // The selection can mix metals, so the footer totals resolve their precision
  // from the selection itself — see `totalPieceFigures`.
  const metalPrecision = useMetalPrecision();

  const [step, setStep] = useState<TransferStep>('form');
  const [transferId, setTransferId] = useState<string | null>(null);
  // Selection is keyed by serial (the add-items key) and keeps the whole piece
  // so the footer totals don't depend on the current search page.
  const [selected, setSelected] = useState<Map<string, MappedPhysicalPiece>>(new Map());

  const enhancedDefaultValues = source_vault_id
    ? { ...defaultValues, sourceVaultId: source_vault_id }
    : defaultValues;

  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t)),
    defaultValues: enhancedDefaultValues,
    mode: 'onChange',
  });

  const sourceVaultId = methods.watch('sourceVaultId');

  const { data: detail } = useVaultTransfer(transferId);
  // The modal is mounted alongside its page, so the vault lookup waits for it
  // to actually open rather than firing on every page load.
  const { options, isLoading: vaultListLoading } = useVaultsList(undefined, {
    query: { enabled: open },
  });

  // Reset the whole flow every time the modal opens.
  useEffect(() => {
    if (!open) return;
    methods.reset(enhancedDefaultValues);
    setStep('form');
    setTransferId(null);
    setSelected(new Map());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // ── Mutations ──────────────────────────────────────────────────────────────
  const { mutateAsync: createTransfer, isPending: creating } = useCreateVaultTransfer();
  const { mutateAsync: cancelTransfer } = useCancelVaultTransfer();
  const { mutateAsync: addItems, isPending: addingItems } = useAddVaultTransferItems();
  const { mutateAsync: removeItem, isPending: removingItem } = useRemoveVaultTransferItem();
  const { mutateAsync: dispatchTransfer, isPending: dispatching } = useDispatchVaultTransfer();

  /** Best-effort cancel of an abandoned pending draft; errors stay silent. */
  const discardDraft = (uuid: string | null) => {
    if (uuid) cancelTransfer({ transferUuid: uuid }).catch(() => {});
  };

  const closeAll = () => {
    setStep('form');
    setTransferId(null);
    setSelected(new Map());
    onClose();
  };

  const onDismiss = () => {
    discardDraft(transferId);
    closeAll();
  };

  // ── Step 1: create the transfer record ─────────────────────────────────────
  const onSubmitForm = methods.handleSubmit(async (values) => {
    try {
      // Resubmitting after a "back" means new header data — the endpoint has no
      // update, so the previous draft is replaced (and its selection dropped).
      discardDraft(transferId);
      const { vault_transfer_uuid } = await createTransfer(mapCreateVaultTransferInput(values));
      setTransferId(vault_transfer_uuid);
      setSelected(new Map());
      setStep('pieces');
    } catch {
      // Interceptor has already surfaced the error; stay on the form.
    }
  });

  // ── Step 2: piece selection ────────────────────────────────────────────────
  const toggleSelect = (piece: MappedPhysicalPiece) =>
    setSelected((prev) => {
      const next = new Map(prev);
      if (next.has(piece.serial_number)) next.delete(piece.serial_number);
      else next.set(piece.serial_number, piece);
      return next;
    });

  // The pieces are already mapped, so the footer only asks the domain layer to
  // total them — no gram arithmetic lives in this view.
  const totals = useMemo(
    () => totalPieceFigures([...selected.values()], metalPrecision),
    [selected, metalPrecision]
  );

  // Sync the transfer's items to the selection (add the missing, remove the
  // deselected — the user may have gone back and changed their picks).
  const onConfirmSelection = async () => {
    if (!transferId || !selected.size) return;

    const existing = detail?.items ?? [];
    const existingSerials = new Set(existing.map(({ serial_number }) => serial_number));
    const toAdd = [...selected.keys()].filter((serial) => !existingSerials.has(serial));
    const toRemove = existing.filter(({ serial_number }) => !selected.has(serial_number));

    try {
      await Promise.all(
        toRemove.map(({ id }) => removeItem({ transferUuid: transferId, itemUuid: id }))
      );
      if (toAdd.length) {
        await addItems({ transferUuid: transferId, data: { serial_numbers: toAdd } });
      }
      setStep('confirm');
    } catch {
      // Interceptor toasts; stay on the piece list.
    }
  };

  // ── Step 3: confirm & dispatch ─────────────────────────────────────────────
  const onRemoveItem = async (item: MappedVaultTransferItem) => {
    if (!transferId) return;

    try {
      await removeItem({ transferUuid: transferId, itemUuid: item.id });
      setSelected((prev) => {
        const next = new Map(prev);
        next.delete(item.serial_number);
        return next;
      });
    } catch {
      // Interceptor toasts; the row stays.
    }
  };

  const onDispatch = async () => {
    if (!transferId) return;

    try {
      await dispatchTransfer(transferId);
      toast.success(m('delivery.transfer-registered'));
      closeAll();
    } catch {
      // Interceptor toasts; stay on the confirm dialog.
    }
  };

  return {
    methods,
    step,
    sourceVaultId,
    detail,
    selected,
    totals,
    isCreating: creating,
    isConfirmingSelection: addingItems || removingItem,
    isRemovingItem: removingItem,
    isDispatching: dispatching,
    onSubmitForm,
    toggleSelect,
    onConfirmSelection,
    onRemoveItem,
    onDispatch,
    onBackToForm: () => setStep('form'),
    onBackToPieces: () => setStep('pieces'),
    onDismiss,
    vaultList: options,
    vaultListLoading,
    disableSourceVaultSelection: !!source_vault_id,
  };
}
