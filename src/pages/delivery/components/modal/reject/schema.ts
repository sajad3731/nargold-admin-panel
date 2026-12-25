import type { TranslateFn } from '@/types/schema.types';

import z from 'zod';

import { DeliveryRejectionReasonType } from '@/api/generated/api';

// ─────────────────────────────────────────────────────────────────────────────
// Reject-request (رد درخواست) form.
//
// Figma shows only the free-text box, but the endpoint also needs a
// `rejection_reason_type`, so the picker is added here on purpose — see
// `DELIVERY_REJECTION_REASON` in `@/constants/selects`. The note stays optional,
// matching the DTO.
// ─────────────────────────────────────────────────────────────────────────────

export const getFormSchema = (t: TranslateFn) =>
  z.object({
    // The empty string is the Select's "nothing picked yet" value, so the input
    // side is a plain string and the enum is what the output has to narrow to —
    // the reason reaches the endpoint as `DeliveryRejectionReasonType` or the
    // form does not submit.
    rejection_reason_type: z
      .string()
      .min(1, { error: t('field-required') })
      .pipe(z.enum(DeliveryRejectionReasonType)),
    reason_note: z.string().optional(),
  });

export type FormValues = z.input<ReturnType<typeof getFormSchema>>;
export type RejectValues = z.output<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  rejection_reason_type: '',
  reason_note: '',
};
