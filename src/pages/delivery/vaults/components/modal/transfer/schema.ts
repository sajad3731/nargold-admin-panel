import type { TranslateFn } from '@/types/schema.types';

import z from 'zod';

import { getSchemaUtils } from '@/components/hook-form';
import { isIranMobile } from '@/utils/number';

// ── Step-1 form (create the transfer) ────────────────────────────────────────
//
// The request body is built by `mapCreateVaultTransferInput` in the delivery
// mappers, not here — the phone the admin types (`09…`) has to reach the backend
// as `+98…`, and that conversion belongs at the mapper boundary with every other
// domain's.

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z
    .object({
      sourceVaultId: z.string().min(1, { error: t('field-required') }),
      destinationVaultId: z.string().min(1, { error: t('field-required') }),
      transferorName: z.string().min(1, { error: t('field-required') }),
      phone: schemaUtils.phoneNumber({ isValid: isIranMobile }),
    })
    .refine((values) => values.sourceVaultId !== values.destinationVaultId, {
      error: t('vaults-must-differ'),
      path: ['destinationVaultId'],
    });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  sourceVaultId: '',
  destinationVaultId: '',
  transferorName: '',
  phone: '',
};
