import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { ProductFormType } from '@/api/generated/api';

import { getSchemaUtils, optionalField } from '@/components/hook-form';

// ============================= DELIVERY SETTINGS — TABLE FILTERS ============================= //
//
// The three controls above the table (نوع / وزن / عیار). This form only drives the
// query — it is a separate react-hook-form context from the editable settings form.
//
// Field names are the search endpoint's own query params, so `useTableSearchParams`
// forwards them verbatim. `metal_types` is NOT part of the form — it comes from the
// GOLD/SILVER tab. `nominal_weight_grams` and `karat` are single exact-match
// scalars on the API (not arrays), hence single Selects.

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    // نوع
    form_types: z.array(optionalField(schemaUtils.enum(ProductFormType))).optional(),
    // وزن
    nominal_weight_grams: z.string().optional(),
    // عیار
    karat: z.string().optional(),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  form_types: [],
  nominal_weight_grams: '',
  karat: '',
};
