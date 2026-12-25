import type { TranslateFn } from '@/types/schema.types';

import z from 'zod';

// ─────────────────────────────────────────────────────────────────────────────
// Form schema for the in-person delivery detail (جزئیات درخواست) modal.
//
// The only editable data is the per-piece serial number: one entry per physical
// piece (see `expandPieces` in the delivery-order-detail mapper). Alongside the
// typed text we keep
// `pieceId` — the uuid of the assignable piece the serial resolved to, written
// by `SerialField` whenever the text exactly matches one of the suggestions it
// fetched. It is the single source of truth for both the ✓/✗ adornment and the
// submit gate: a serial that was typed but never matched a real piece must not
// be submittable, so in 'edit' mode both a missing serial and an unmatched one
// are errors. In 'view' mode nothing is validated.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Stands in for `pieceId` on serials that arrived already assigned from the
 * order detail. Those pieces are no longer *assignable*, so they never come
 * back from the suggestions endpoint and would otherwise read as invalid.
 */
export const PRE_ASSIGNED_PIECE = 'PRE_ASSIGNED';

export const getFormSchema = (t: TranslateFn, editable: boolean) =>
  z.object({
    pieces: z.array(
      z
        .object({
          serial: z.string(),
          pieceId: z.string().nullable(),
        })
        .superRefine(({ serial, pieceId }, ctx) => {
          if (!editable) return;

          // Both issues are reported on `serial` so the input renders them.
          if (!serial) {
            ctx.addIssue({ code: 'custom', message: t('field-required'), path: ['serial'] });
          } else if (!pieceId) {
            ctx.addIssue({ code: 'custom', message: t('serial-not-found'), path: ['serial'] });
          }
        })
    ),
  });

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;
export type PieceForm = FormValues['pieces'][number];

// The pieces are seeded from the request detail when the modal opens, so the
// form starts empty and is filled in by the hook (see use-request.ts).
export const defaultValues: FormValues = {
  pieces: [],
};
