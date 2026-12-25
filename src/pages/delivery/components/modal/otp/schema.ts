import type { TranslateFn } from '@/types/schema.types';

import z from 'zod';

// ─────────────────────────────────────────────────────────────────────────────
// The delivery OTP dialog holds a single 6-digit code. `MuiOtpInput` keeps the
// slots as one string, so length is the only rule worth stating.
// ─────────────────────────────────────────────────────────────────────────────

export const OTP_LENGTH = 6;

export const getFormSchema = (t: TranslateFn) =>
  z.object({
    code: z.string().length(OTP_LENGTH, { error: t('field-required') }),
  });

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  code: '',
};
