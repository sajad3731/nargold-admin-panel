import type { FC, ReactNode } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';

import {
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  Stack,
  Typography,
} from '@mui/material';

import { Dialog, type DialogProps } from '@/components/dialog';

import { useTranslate } from '@/locales';

import { Field, Form } from '@/components/hook-form';
import { DELIVERY_REJECTION_REASON } from '@/constants/selects';

import type { MappedDeliveryOrderDetail } from '@/domains/delivery/mappers/delivery-order-detail.mapper';
import { fThousandSeparator } from '@/utils/number';
import { defaultValues, type FormValues, getFormSchema, type RejectValues } from './schema';

// ─────────────────────────────────────────────────────────────────────────────
// Reject-request (رد درخواست) dialog: a read-only recap of the order, a reason
// picker, and an optional note. Submitting is the caller's job — this dialog
// never talks to the API itself.
// ─────────────────────────────────────────────────────────────────────────────

const Cell: FC<{ label: string; value: ReactNode }> = ({ label, value }) => (
  <Grid size={{ xs: 6, sm: 3 }}>
    <Stack sx={{ gap: 0.5 }}>
      <Typography variant="caption" sx={{ color: 'text.secondary' }} noWrap>
        {label}
      </Typography>
      <Typography variant="subtitle2" noWrap>
        {value}
      </Typography>
    </Stack>
  </Grid>
);

type RejectModalProps = Omit<DialogProps, 'onClose' | 'onSubmit'> & {
  detail?: MappedDeliveryOrderDetail;
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (values: RejectValues) => void;
};

export const RejectModal: FC<RejectModalProps> = ({
  detail,
  isSubmitting,
  onClose,
  onSubmit,
  ...dialogProps
}) => {
  const { t } = useTranslate('common');

  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t)) as any,
    defaultValues,
    mode: 'onSubmit',
  });

  // Start clean on every visit — a reason typed and abandoned last time should
  // not be pre-filled the next.
  useEffect(() => {
    if (dialogProps.open) methods.reset(defaultValues);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dialogProps.open]);

  const customerName =
    [detail?.user.first_name, detail?.user.last_name].filter(Boolean).join(' ') || '-';

  return (
    <Dialog fullWidth maxWidth="sm" onClose={onClose} {...dialogProps}>
      <DialogTitle sx={{ m: 0, fontSize: '20px !important' }}>{t('reject-request')}</DialogTitle>

      <Form
        methods={methods}
        onSubmit={methods.handleSubmit((values) => onSubmit(values as RejectValues))}
      >
        <DialogContent dividers>
          <Stack sx={{ gap: 3 }}>
            <Grid
              container
              spacing={2.5}
              className="ss02"
              sx={{ p: 2.5, borderRadius: 2, bgcolor: 'background.neutral' }}
            >
              <Cell label={t('request-number')} value={detail?.request_number ?? '-'} />
              <Cell label={t('customer-name')} value={customerName} />
              <Cell
                label={`${t('weight')} (${t('gram')})`}
                value={fThousandSeparator(detail?.total_product_grams)}
              />
              <Cell
                label={t('number-of-pieces')}
                value={fThousandSeparator(detail?.total_pieces)}
              />
            </Grid>

            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {t('reject-request-hint')}
            </Typography>

            <Field.Select name="rejection_reason_type" label={t('reject-reason')}>
              {DELIVERY_REJECTION_REASON.map(({ value, label }) => (
                <MenuItem key={value} value={value}>
                  {t(label)}
                </MenuItem>
              ))}
            </Field.Select>

            <Field.Text name="reason_note" multiline minRows={3} label={t('reject-reason-note')} />
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button type="button" variant="outlined" onClick={onClose}>
            {t('back')}
          </Button>
          <Button type="submit" variant="contained" color="error" disabled={isSubmitting}>
            {t('reject-request')}
          </Button>
        </DialogActions>
      </Form>
    </Dialog>
  );
};

export default RejectModal;
