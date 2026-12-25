import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';

import {
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  Link,
  Stack,
  Typography,
} from '@mui/material';

import { Dialog, type DialogProps } from '@/components/dialog';

import { useWebOtp } from '@/hooks/use-web-otp';

import { toEnglishDigits } from '@/utils/number/digits';

import { useTranslate } from '@/locales';

import { Field, Form } from '@/components/hook-form';

import { defaultValues, type FormValues, getFormSchema, OTP_LENGTH } from './schema';

// ─────────────────────────────────────────────────────────────────────────────
// Verification-code dialog (کد تایید) for closing out a delivery order.
//
// The dialog owns nothing but the code input and the countdown; issuing and
// verifying the OTP are the caller's business. `nonce` is what identifies the
// *current* code — when the caller re-issues, the new nonce restarts the timer.
// ─────────────────────────────────────────────────────────────────────────────

const formatCountdown = (totalSeconds: number) => {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
};

type OtpModalProps = Omit<DialogProps, 'onClose' | 'onSubmit'> & {
  /** Customer mobile the code was sent to — masked for display. */
  phone?: string | null;
  /** Replaces the "sent to {phone}" line where there is no phone to name (the
   *  transfer-receive code goes to the operator, not to a customer). */
  description?: React.ReactNode;
  /** Identifies the code currently in play; a new one restarts the countdown. */
  nonce: string;
  /** Seconds this code stays valid, straight from the issue response. */
  expiresIn: number;
  isSubmitting?: boolean;
  isResending?: boolean;
  onResend: () => void;
  onClose: () => void;
  onSubmit: (code: string) => void;
};

export const OtpModal: FC<OtpModalProps> = ({
  phone,
  description,
  nonce,
  expiresIn,
  isSubmitting,
  isResending,
  onResend,
  onClose,
  onSubmit,
  ...dialogProps
}) => {
  const { t } = useTranslate('common');

  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t)),
    defaultValues,
    mode: 'onSubmit',
  });

  const [remaining, setRemaining] = useState(expiresIn);

  // Codes we already fired off, so a re-render (or the parent flipping
  // `isSubmitting`) never submits the same digits twice.
  const submittedCode = useRef<string | null>(null);

  // Restart on every freshly issued code, and clear whatever the user had typed
  // for the old one.
  useEffect(() => {
    setRemaining(expiresIn);
    submittedCode.current = null;
    methods.reset(defaultValues);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nonce, expiresIn]);

  useEffect(() => {
    if (remaining <= 0) return undefined;

    const id = setInterval(() => setRemaining((value) => Math.max(value - 1, 0)), 1000);
    return () => clearInterval(id);
  }, [remaining]);

  const expired = remaining <= 0;

  const handleSubmit = methods.handleSubmit(({ code }) => onSubmit(code));

  // Android Chrome can lift the code straight out of the incoming SMS.
  const listenForSms = !!dialogProps.open && !expired;
  useWebOtp((code) => {
    methods.setValue('code', toEnglishDigits(code).replace(/\D/g, '').slice(0, OTP_LENGTH));
  }, listenForSms);

  // The last digit — typed, pasted or read from the SMS — submits on its own.
  const code = methods.watch('code');
  useEffect(() => {
    if (expired || isSubmitting) return;
    if (code.length !== OTP_LENGTH || submittedCode.current === code) return;

    submittedCode.current = code;
    handleSubmit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, expired, isSubmitting]);

  return (
    // While the code is in flight the dialog stays put — no backdrop/Esc close.
    <Dialog fullWidth maxWidth="xs" onClose={isSubmitting ? undefined : onClose} {...dialogProps}>
      <DialogTitle sx={{ m: 0, fontSize: '20px !important' }}>{t('verification-code')}</DialogTitle>

      <Form methods={methods} onSubmit={handleSubmit}>
        <DialogContent dividers>
          <Stack sx={{ gap: 3, alignItems: 'center', py: 1 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }} className="ss02">
              {description ?? t('otp-sent-to', { phone })}
            </Typography>

            <Field.Code name="code" length={OTP_LENGTH} maxSize={40} />

            {expired ? (
              <Link
                component="button"
                type="button"
                variant="caption"
                disabled={isResending}
                onClick={onResend}
              >
                {t('resend-code')}
              </Link>
            ) : (
              <Typography variant="caption" sx={{ color: 'text.secondary' }} className="ss02">
                {t('resend-code-in', { timer: formatCountdown(remaining) })}
              </Typography>
            )}
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button type="button" variant="outlined" onClick={onClose} disabled={isSubmitting}>
            {t('dismiss')}
          </Button>
          <Button type="submit" variant="contained" loading={isSubmitting} disabled={expired}>
            {t('confirm-code')}
          </Button>
        </DialogActions>
      </Form>
    </Dialog>
  );
};

export default OtpModal;
