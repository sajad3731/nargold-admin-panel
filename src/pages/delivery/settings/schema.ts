import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { getSchemaUtils } from '@/components/hook-form';

// ============================= DELIVERY SETTINGS — EDIT FORM ============================= //
//
// Holds the values saved by the page's EDIT/SAVE box. One `settings` entry per
// product row, keyed back to its product by `physicalProductUuid` — that uuid is
// the path param of `PATCH /admin/delivery/products/{physical_product_uuid}`, so
// each row is saved by its own request. Row field names are indexed
// (`settings.${index}.makingFeePercent`) so rows never share a value.
//
// This is a separate react-hook-form context from the table filters.
//
// `maxCount` (تعداد قطعه در هر سفارش) is NOT part of the product patch — that
// setting belongs to the delivery-config record and is saved by its own
// endpoint (`PATCH /admin/delivery/config`) in the same submit.

export const getDeliverySettingsSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    // Max pieces per order — separate endpoint, see note above.
    maxCount: schemaUtils.numberInput({ int: true, min: 0 }).optional(),

    // Per-product row settings.
    settings: z.array(
      z.object({
        physicalProductUuid: z.string(),
        // کارمزد ساخت, percent (UI shows a `%` adornment). Kept as the raw input
        // string so the mapper scales it on the string form; '' is left unsent.
        makingFeePercent: z
          .string()
          .refine(
            (val) => val === '' || (Number(val) >= 0 && Number(val) <= 100),
            t('range-between', { min: 0, max: 100 })
          )
          .optional(),
      })
    ),
  });
};

export type DeliverySettingsFormValues = z.infer<ReturnType<typeof getDeliverySettingsSchema>>;

export const deliverySettingsDefaultValues: DeliverySettingsFormValues = {
  maxCount: undefined,
  settings: [],
};
