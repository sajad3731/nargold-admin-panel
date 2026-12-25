import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { MetalType, PhysicalPieceStatusType, ProductFormType } from '@/api/generated/api';

import { getSchemaUtils, optionalField } from '@/components/hook-form';

// ===================== VAULT PIECES (قطعات خزانه) — TABLE FILTERS ===================== //
//
// The controls above the pieces table (سریال / نوع / جنس / وزن / عیار / وضعیت / تاریخ ورود / تاریخ خروج).
// Field names are the search endpoint's own query params, so `useTableSearchParams`
// can forward them verbatim. `vault_uuid` is NOT part of the form — the tab is
// scoped to the route's vault and passes it from index.tsx.
//
// `nominal_weight_grams` and `karat` are single exact-match scalars on the API
// (not arrays), hence single Selects over the hand-maintained lists in
// constants/selects.ts.

export const getPiecesSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return (
    z
      .object({
        // سریال
        serial_number: z.string().optional(),
        // نوع
        form_types: z.array(optionalField(schemaUtils.enum(ProductFormType))).optional(),
        // جنس
        metal_types: z.array(optionalField(schemaUtils.enum(MetalType))).optional(),
        // وزن
        nominal_weight_grams: z.string().optional(),
        // عیار
        karat: z.string().optional(),
        // وضعیت
        status_types: z.array(optionalField(schemaUtils.enum(PhysicalPieceStatusType))).optional(),
      })
      // تاریخ ورود / تاریخ خروج
      .extend(schemaUtils.dateRange('intake_at_from', 'intake_at_to'))
      .extend(schemaUtils.dateRange('exit_at_from', 'exit_at_to'))
      .superRefine(schemaUtils.dateRangeRefine('intake_at_from', 'intake_at_to'))
      .superRefine(schemaUtils.dateRangeRefine('exit_at_from', 'exit_at_to'))
  );
};

export type FormValues = z.infer<ReturnType<typeof getPiecesSchema>>;

export const defaultValues: FormValues = {
  serial_number: '',
  form_types: [],
  metal_types: [],
  nominal_weight_grams: '',
  karat: '',
  status_types: [],
  intake_at_from: null,
  intake_at_to: null,
  exit_at_from: null,
  exit_at_to: null,
};
