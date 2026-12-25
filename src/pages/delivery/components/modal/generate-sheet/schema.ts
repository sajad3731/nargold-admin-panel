import type { MetalType } from '@/api/generated/api';
import type { TranslateFn } from '@/types/schema.types';

import z from 'zod';

// ─────────────────────────────────────────────────────────────────────────────
// Form schema for the "create bullion strike sheet" (ایجاد شیت ضرب شمش) modal.
//
// Each product row mirrors the columns of the intake-sheet the backend consumes
// (`PieceIntakeRowDTOV1`): form type (نوع), metal (جنس), nominal weight (وزن),
// karat (عیار) — plus how many pieces of it to strike. On generate, every row is
// expanded to `count` sheet lines with a blank serial-number column.
// ─────────────────────────────────────────────────────────────────────────────

/** Pieces one product row may strike at once — see the note on `count` below. */
export const MAX_PIECES_PER_ROW = 1000;

export const getFormSchema = (t: TranslateFn) => {
  const requiredString = z.string().min(1, { error: t('field-required') });

  return z.object({
    products: z
      .array(
        z.object({
          formType: requiredString,
          metalType: requiredString,
          weight: requiredString,
          karat: requiredString,
          // Capped as well as floored: every piece becomes its own sheet line,
          // so a mistyped count is a runaway file rather than a bad value.
          count: z
            .number()
            .min(1, { error: t('range-between', { min: 1, max: MAX_PIECES_PER_ROW }) })
            .max(MAX_PIECES_PER_ROW, {
              error: t('range-between', { min: 1, max: MAX_PIECES_PER_ROW }),
            }),
        })
      )
      .min(1),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;
export type ProductRow = FormValues['products'][number];

// Karat (عیار) options per metal — gold is measured in karats, silver in
// fineness (same convention as the CurrencyMeta karat field).
export const KARAT_OPTIONS: Record<MetalType, number[]> = {
  GOLD: [18, 24],
  SILVER: [999, 925],
};

// The purity-equivalent divisor is NOT redeclared here — it lives once, in
// `PURITY_REFERENCE` (@/utils/number), shared with the delivery mappers and OTC.

// A single empty product row — the seed row and the shape "add product" appends.
export const emptyProduct: ProductRow = {
  formType: '',
  metalType: '',
  weight: '',
  karat: '',
  count: 1,
};

export const defaultValues: FormValues = {
  products: [emptyProduct],
};
