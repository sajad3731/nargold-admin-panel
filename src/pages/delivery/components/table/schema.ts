import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { DeliveryOrderStatusType, MetalType } from '@/api/generated/api';

import { getSchemaUtils, optionalField } from '@/components/hook-form';

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z
    .object({
      search: z.string().optional(),
      vault_uuid: z.string().optional(),
      metal_types: z.array(optionalField(schemaUtils.enum(MetalType))).optional(),
      status_types: z.array(optionalField(schemaUtils.enum(DeliveryOrderStatusType))).optional(),
    })
    .extend(schemaUtils.dateRange('request_date_from', 'request_date_to'))
    .extend(schemaUtils.dateRange('delivery_date_from', 'delivery_date_to'))
    .superRefine(schemaUtils.dateRangeRefine('request_date_from', 'request_date_to'))
    .superRefine(schemaUtils.dateRangeRefine('delivery_date_from', 'delivery_date_to'));
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  search: '',
  vault_uuid: '',
  metal_types: [],
  status_types: [],
  request_date_from: null,
  request_date_to: null,
  delivery_date_from: null,
  delivery_date_to: null,
};
