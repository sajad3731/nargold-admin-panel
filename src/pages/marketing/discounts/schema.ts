import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { OTCDiscountType } from '@/api/generated/api';

import { getSchemaUtils, optionalField } from '@/components/hook-form';

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    search: optionalField(schemaUtils.string()).optional(),
    discount_type: optionalField(schemaUtils.enum(OTCDiscountType)).optional(),
    is_active: optionalField(schemaUtils.boolean()).optional(),
    include_archived: schemaUtils.boolean().optional(),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  search: '',
  discount_type: '' as any,
  is_active: '' as any,
  include_archived: false,
};
