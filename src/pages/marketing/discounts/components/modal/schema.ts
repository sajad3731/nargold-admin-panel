import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import {
  OTCDiscountType,
  OTCDiscountUsageType,
  OTCDiscountUserAccessType,
  TradeSideType,
} from '@/api/generated/api';

import { getSchemaUtils, optionalField, optionalFieldNonNullable } from '@/components/hook-form';

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    code: schemaUtils.string(),
    discount_type: schemaUtils.enum(OTCDiscountType),
    value: z
      .string()
      .min(1, t('required-field'))
      .or(z.number().min(1, t('required-field'))),
    usage_type: optionalFieldNonNullable(schemaUtils.enum(OTCDiscountUsageType)).optional(),
    user_access_type: optionalFieldNonNullable(
      schemaUtils.enum(OTCDiscountUserAccessType)
    ).optional(),
    is_active: schemaUtils.boolean(),
    valid_from: optionalField(schemaUtils.date()).optional(),
    valid_until: optionalField(schemaUtils.date()).optional(),
    applies_to_side: optionalField(schemaUtils.enum(TradeSideType)).optional().nullable(),
    applies_to_base_currency_type: optionalField(schemaUtils.currencyCode()).optional().nullable(),
    applies_to_quote_currency_type: optionalField(schemaUtils.currencyCode()).optional().nullable(),
    user_uuids_csv_file: optionalField(schemaUtils.file()).nullable(),
    utm_campaign: z.string().optional().nullable(),
  });
};

export type FormSchema = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormSchema = {
  code: '',
  discount_type: '' as any,
  value: 0,
  usage_type: undefined,
  user_access_type: undefined,
  is_active: true,
  valid_from: null,
  valid_until: null,
  applies_to_side: undefined,
  applies_to_base_currency_type: undefined,
  applies_to_quote_currency_type: 'IRR',
  user_uuids_csv_file: null,
  utm_campaign: '',
};
