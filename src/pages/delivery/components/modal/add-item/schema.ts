import type { TranslateFn } from '@/types/schema.types';

import z from 'zod';

// The only form field in the modal — the destination vault. The piece selection
// lives in `useAddItem` state, not in the form, because it is driven by the
// table's checkboxes rather than by an input.

export const getFormSchema = (t: TranslateFn) =>
  z.object({
    vaultId: z.string().min(1, { error: t('field-required') }),
  });

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  vaultId: '',
};
