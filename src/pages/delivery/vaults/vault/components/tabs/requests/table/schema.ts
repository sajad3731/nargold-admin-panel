import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { DeliveryOrderStatusType, MetalType } from '@/api/generated/api';

import { getSchemaUtils, optionalField } from '@/components/hook-form';

// ===================== VAULT DELIVERY REQUESTS (درخواست‌های تحویل) — TABLE FILTERS ===================== //
//
// The controls above the requests table (جستجو / جنس / وضعیت / تاریخ درخواست / روز تحویل).
// Field names are the search endpoint's own query params, so `useTableSearchParams`
// can forward them verbatim. `vault_uuid` is NOT part of the form — the tab is
// scoped to the route's vault and passes it from index.tsx. That is the one
// difference from the all-vaults list at pages/delivery/components/table.

export const getRequestsSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return (
    z
      .object({
        // جستجو
        search: z.string().optional(),
        // جنس
        metal_types: z.array(optionalField(schemaUtils.enum(MetalType))).optional(),
        // وضعیت
        status_types: z.array(optionalField(schemaUtils.enum(DeliveryOrderStatusType))).optional(),
      })
      // تاریخ درخواست / روز تحویل
      .extend(schemaUtils.dateRange('request_date_from', 'request_date_to'))
      .extend(schemaUtils.dateRange('delivery_date_from', 'delivery_date_to'))
      .superRefine(schemaUtils.dateRangeRefine('request_date_from', 'request_date_to'))
      .superRefine(schemaUtils.dateRangeRefine('delivery_date_from', 'delivery_date_to'))
  );
};

export type FormValues = z.infer<ReturnType<typeof getRequestsSchema>>;

export const defaultValues: FormValues = {
  search: '',
  metal_types: [],
  status_types: [],
  request_date_from: null,
  request_date_to: null,
  delivery_date_from: null,
  delivery_date_to: null,
};
