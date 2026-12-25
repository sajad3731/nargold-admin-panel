import type { FC, ReactNode } from 'react';
import type { TranslateFn } from '@/types/schema.types';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import {
  Box,
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';

import { Dialog } from '@/components/dialog';

import { useTranslate } from '@/locales';

import { VaultTransferStatusType } from '@/api/generated/api';
import { useRoles } from '@/auth/context/use-roles';
import { PERM } from '@/auth/permissions.generated';
import { Field, Form } from '@/components/hook-form';
import { Iconify } from '@/components/iconify';
import { Scrollbar } from '@/components/scrollbar';
import { ShowCurrency } from '@/components/show-currency';
import { toast } from '@/components/snackbar';
import { totalPurityEquivalentLabelKey } from '@/constants/purity';
import { useIssueVaultTransferOtp } from '@/domains/delivery/hooks/useIssueVaultTransferOtp';
import { useReceiveVaultTransfer } from '@/domains/delivery/hooks/useReceiveVaultTransfer';
import { useUploadVaultTransferInvoice } from '@/domains/delivery/hooks/useUploadVaultTransferInvoice';
import { useVaultTransfer } from '@/domains/delivery/hooks/useVaultTransfer';
import { fThousandSeparator } from '@/utils/number';

import { OtpModal } from '../modal/otp';

// ─────────────────────────────────────────────────────────────────────────────
// Transfer invoice / details, opened from a row of the transfer history tab.
//
// Two designs, one component — the summary grid and the piece table are shared,
// and only the invoice affordance differs:
//
//   upload    "آپلود فاکتور انتقال" — hint + dropzone, ثبت فاکتور / انصراف.
//   read-only "فاکتور انتقال"       — details only, single بازگشت.
//
// Read-only covers both "no permission" and "the invoice is already uploaded":
// the endpoint takes one file per transfer and replacing it is not part of this
// flow, so once a file exists there is nothing left to submit.
//
// An IN_TRANSIT transfer also offers تحویل گرفتن — the OTP-guarded receive step
// that moves it to RECEIVED and lands its pieces in the destination vault. The
// OTP dialog replaces this one rather than stacking over it.
// ─────────────────────────────────────────────────────────────────────────────

const uploadSchema = (t: TranslateFn) =>
  z.object({ file: z.instanceof(File, { error: t('files-required') }) });
type UploadValues = z.infer<ReturnType<typeof uploadSchema>>;
const uploadDefaultValues = { file: undefined as unknown as File };

const Info: FC<{ label: string; value: ReactNode }> = ({ label, value }) => (
  <Stack sx={{ gap: 0.5 }}>
    <Typography variant="caption" sx={{ color: 'text.secondary' }} noWrap>
      {label}
    </Typography>
    <Typography variant="subtitle2" sx={{ maxWidth: '100%', textOverflow: 'ellipsis' }} noWrap>
      {value}
    </Typography>
  </Stack>
);

interface TransferDetailsModalProps {
  open: boolean;
  transferId?: string | null;
  onClose: () => void;
}

export const TransferDetailsModal: FC<TransferDetailsModalProps> = ({
  open,
  transferId,
  onClose,
}) => {
  const { t } = useTranslate('common');
  const { t: m } = useTranslate('messages');

  const { can, canAll } = useRoles();
  const canUpload = can(
    PERM.uploadVaultTransferInvoiceApiV1AdminDeliveryTransfersTransferUuidInvoicePost
  );
  // Receiving is one chain: issue the code, then confirm it.
  const canReceive = canAll([
    PERM.issueVaultTransferOtpApiV1AdminDeliveryTransfersTransferUuidOtpPost,
    PERM.receiveVaultTransferApiV1AdminDeliveryTransfersTransferUuidReceivePost,
  ]);

  const { data: detail, isLoading } = useVaultTransfer(open ? transferId : null);
  const { mutateAsync: uploadInvoice, isPending } = useUploadVaultTransferInvoice();
  const { mutateAsync: issueOtp, isPending: issuingOtp } = useIssueVaultTransferOtp();
  const { mutateAsync: receiveTransfer, isPending: receiving } = useReceiveVaultTransfer();

  const [otp, setOtp] = useState<{ nonce: string; expiresIn: number } | null>(null);

  const methods = useForm<UploadValues>({
    resolver: zodResolver(uploadSchema(t)),
    defaultValues: uploadDefaultValues,
  });

  const fileValue = methods.watch('file');

  // Start fresh on every open so a previous pick — or an abandoned OTP step —
  // doesn't linger.
  useEffect(() => {
    if (open) {
      methods.reset(uploadDefaultValues);
      setOtp(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const inTransit = detail?.status_type === VaultTransferStatusType.IN_TRANSIT;
  // The upload endpoint stores the signed paper against the transfer, and only an
  // IN_TRANSIT one has a paper to sign — a PENDING (not yet dispatched) or
  // CANCELED transfer has no `invoice_file_uuid` either.
  const showUpload = canUpload && inTransit && !detail.invoice_file_uuid;
  const showReceive = canReceive && inTransit;

  const onSubmit = async ({ file }: UploadValues) => {
    if (!transferId) return;

    try {
      await uploadInvoice({ transferUuid: transferId, file });
      toast.success(m('delivery.transfer-invoice-uploaded'));
      onClose();
    } catch {
      // The axios interceptor owns the error toast; keep the dialog open.
    }
  };

  // ── Receive (OTP-guarded) ──────────────────────────────────────────────────
  const requestOtp = async () => {
    if (!transferId) return;

    const { nonce_code, expires_in } = await issueOtp({
      transferUuid: transferId,
      data: { action: 'RECEIVE' },
    });

    setOtp({ nonce: nonce_code, expiresIn: expires_in });
    toast.success(m('delivery.otp-sent'));
  };

  const onReceive = async () => {
    try {
      await requestOtp();
    } catch {
      // Interceptor toasts; stay on the details dialog.
    }
  };

  const onResendOtp = async () => {
    try {
      await requestOtp();
    } catch {
      // Interceptor toasts; the existing nonce stays usable until it expires.
    }
  };

  const onConfirmOtp = async (otpCode: string) => {
    if (!transferId || !otp) return;

    try {
      await receiveTransfer({
        transferUuid: transferId,
        data: { otp_code: otpCode, nonce_code: otp.nonce },
      });
      toast.success(m('delivery.transfer-received'));
      setOtp(null);
      onClose();
    } catch {
      // Wrong or expired code — keep the dialog open so it can be retried.
    }
  };

  const gram = t('gram');
  const placeholder = isLoading ? '...' : '-';

  // Metals come off the items — the transfer itself has no single "جنس".
  const metals = [...new Set((detail?.items ?? []).map(({ metal_type }) => metal_type))]
    .map((metal) => t(`metal-types.${metal}`))
    .join('، ');

  // Order follows the Figma (RTL: first cell renders rightmost).
  const summary = [
    // No `?? 0` anywhere below: a transfer that has not loaded yet has no
    // figures, and showing a zero we invented is worse than showing nothing.
    {
      label: t('number-of-pieces'),
      value: fThousandSeparator(detail?.total_pieces) ?? placeholder,
    },
    {
      label: t('total-net-weight'),
      value: <ShowCurrency value={detail?.total_net_weight_grams} currencyType={gram} />,
    },
    {
      // Labelled with the عیار only when every item shares one.
      label: t(totalPurityEquivalentLabelKey(detail?.total_purity_reference)),
      value: <ShowCurrency value={detail?.total_purity_equivalent_grams} currencyType={gram} />,
    },
    { label: t('genre'), value: metals || placeholder },
    // Both vaults travel on the transfer itself, names included.
    { label: t('source-vault'), value: detail?.source_vault.name ?? placeholder },
    { label: t('destination-vault'), value: detail?.destination_vault.name ?? placeholder },
    { label: t('transferor'), value: detail?.transferor_name || placeholder },
    // The detail DTO carries no phone — the number is only collected on the
    // create-transfer form. Kept for the layout until the API exposes it.
    { label: t('contact-number'), value: placeholder },
  ];

  const COLUMNS = [t('serial'), t('genre'), t('type'), t('caliber'), t('weight')];

  return (
    <>
      <Dialog
        fullWidth
        maxWidth="sm"
        // The OTP dialog replaces this one rather than stacking over it.
        open={open && !otp}
        onClose={onClose}
        slotProps={{ paper: { sx: { minWidth: { xs: '90%', sm: 300 } } } }}
      >
        <DialogTitle sx={{ m: 0, fontSize: '20px !important' }}>
          {showUpload ? t('upload-transfer-invoice') : t('transfer-invoice')}
        </DialogTitle>

        <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
          <DialogContent>
            <Stack sx={{ gap: 2 }} className="ss02">
              {showUpload && (
                <>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {t('upload-signed-invoice-hint')}
                  </Typography>

                  <Field.Upload
                    name="file"
                    accept={{
                      'application/pdf': ['.pdf'],
                      'image/*': ['.png', '.jpg', '.jpeg'],
                    }}
                    sx={{ minHeight: 300, bgcolor: 'transparent', py: 2.5 }}
                    placeholder={
                      <Stack sx={{ alignItems: 'center', gap: 0.5 }}>
                        <Iconify
                          icon="eva:cloud-upload-fill"
                          width={40}
                          sx={{ color: 'text.disabled' }}
                        />
                        <Typography variant="subtitle2">{t('upload-file')}</Typography>
                      </Stack>
                    }
                  />
                </>
              )}

              <Grid
                container
                spacing={3}
                sx={{ p: 3, borderRadius: 1, bgcolor: 'background.neutral' }}
              >
                {summary.map(({ label, value }) => (
                  <Grid key={label} size={{ xs: 6, sm: 3 }}>
                    <Info label={label} value={value} />
                  </Grid>
                ))}
              </Grid>

              <Box sx={{ maxHeight: 300, overflow: 'auto', borderRadius: 1 }}>
                <Scrollbar>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        {COLUMNS.map((label) => (
                          <TableCell key={label} align="center" sx={{ whiteSpace: 'nowrap' }}>
                            {label}
                          </TableCell>
                        ))}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {detail?.items.map((item) => (
                        <TableRow key={item.id} hover>
                          <TableCell align="center">
                            <Typography variant="subtitle2" dir="ltr" noWrap>
                              {item.serial_number}
                            </Typography>
                          </TableCell>
                          <TableCell align="center">
                            {t(`metal-types.${item.metal_type}`)}
                          </TableCell>
                          <TableCell align="center">
                            {t(`product-form-types.${item.form_type}`)}
                          </TableCell>
                          <TableCell align="center">{item.karat}</TableCell>
                          <TableCell align="center" sx={{ whiteSpace: 'nowrap' }}>
                            <ShowCurrency value={item.unit_net_weight_grams} currencyType={gram} />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Scrollbar>
              </Box>
            </Stack>
          </DialogContent>

          <DialogActions sx={{ gap: 1.5 }}>
            <Button variant="outlined" color="inherit" onClick={onClose}>
              {showUpload ? t('dismiss') : t('back')}
            </Button>
            {showReceive && (
              <Button type="button" variant="outlined" loading={issuingOtp} onClick={onReceive}>
                {t('receive-transfer')}
              </Button>
            )}
            {showUpload && (
              <Button
                type="submit"
                variant="contained"
                color="inherit"
                loading={isPending}
                disabled={!fileValue}
              >
                {t('submit-invoice')}
              </Button>
            )}
          </DialogActions>
        </Form>
      </Dialog>

      {otp && (
        <OtpModal
          open={open}
          // The receive code goes to the operator taking delivery, not to a
          // customer, so there is no number to name here.
          description={t('otp-sent-to-operator')}
          nonce={otp.nonce}
          expiresIn={otp.expiresIn}
          isSubmitting={receiving}
          isResending={issuingOtp}
          onResend={onResendOtp}
          onSubmit={onConfirmOtp}
          onClose={() => setOtp(null)}
        />
      )}
    </>
  );
};
