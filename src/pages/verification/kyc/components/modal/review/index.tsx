import type { MappedSearchKyc } from '@/domains/verification/kyc/mappers/search-kyc.mapper';
import type { DialogProps } from '@/components/dialog';
import type { FC } from 'react';

import { CheckCircle2, XCircle } from 'lucide-react';

import {
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  Stack,
  Typography,
  useTheme,
} from '@mui/material';

import { toJalali } from '@/utils/date';

import { useAssessCommitment } from '@/domains/verification/kyc/hooks/useAssessCommitment';
import { useAssessNationalCard } from '@/domains/verification/kyc/hooks/useAssessNationalCard';
import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { Dialog } from '@/components/dialog';
import { ImageViewer } from '@/components/image-viewer';
import { toast } from '@/components/snackbar';

interface KycReviewModalProps extends DialogProps {
  data: MappedSearchKyc & {
    label?: string | null;
    imageLabel?: string | null;
    imageUrl?: string | null;
  };
  reviewType: 'nationalCard' | 'commitment';
  onConfirm: () => void;
  onReject: () => void;
}

export const KycReviewModal: FC<KycReviewModalProps> = ({
  data,
  reviewType,
  onConfirm,
  onReject,
  ...props
}) => {
  const { t } = useTranslate('common');
  const { t: m } = useTranslate('messages');
  const theme = useTheme();

  const { label, imageLabel, imageUrl, ...rowData } = data;

  // Approve and reject both land on the same assess endpoint (they differ only
  // in the decision they send), and the reject dialog is reachable only through
  // the reject button — so one permission gates both. The document viewer above
  // stays visible either way: reading a KYC submission is its own surface.
  const assessPerm =
    reviewType === 'nationalCard'
      ? PERM.assessNationalCardApiV1AdminUsersUserUuidKycNationalCardPatch
      : PERM.assessConsentDocumentApiV1AdminUsersUserUuidKycConsentDocumentPatch;

  const modalCloseHandler = (e: any) => {
    if (!props.onClose) return;
    props.onClose(e, 'escapeKeyDown');
  };

  // ==================== API CALL ==================== //
  const { mutateAsync: assessNationalCard, isPending: assessNationalCardLoading } =
    useAssessNationalCard();
  const { mutateAsync: assessCommitment, isPending: assessCommitmentLoading } =
    useAssessCommitment();

  const onSubmit = async () => {
    if (!rowData?.id) return;

    try {
      if (reviewType === 'nationalCard') {
        // Approve national card
        await assessNationalCard({
          id: rowData.id,
          assessType: 'APPROVED',
        });
        toast.success(m('kyc.national-card-approved'));
      } else {
        // The national card must be approved before the commitment can be reviewed
        if (rowData?.nationalCardStatus !== 'APPROVED') {
          toast.error(m('kyc.national-card-must-be-approved-first'));
          return;
        }
        // Approve commitment
        await assessCommitment({
          id: rowData.id,
          assessType: 'APPROVED',
        });
        toast.success(m('kyc.commitment-approved'));
      }
      onConfirm();
    } catch (error) {
      // The API error toast is shown globally by the axios interceptor.
      console.error(error);
    }
  };

  return (
    <Dialog {...props} onClose={modalCloseHandler}>
      <DialogTitle sx={{ m: 0, fontSize: '20px !important' }}>{label}</DialogTitle>
      <DialogContent sx={{ p: 3 }}>
        <Stack
          direction="column"
          sx={{
            gap: 0.5,
            justifyContent: 'center',
            alignItems: 'center',
            py: 3,
          }}
        >
          <Typography variant="caption" color={theme.palette.grey[500]}>
            {t('full-name')}
          </Typography>
          <Typography variant="subtitle1">{rowData.fullName}</Typography>
        </Stack>
        <Divider />
        <Stack
          direction="row"
          divider={<Divider flexItem orientation="vertical" />}
          sx={{
            py: 3,
          }}
        >
          <Stack
            direction="column"
            sx={{
              width: '50%',
              gap: 0.5,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Typography variant="caption" color={theme.palette.grey[500]}>
              {t('request-date')}
            </Typography>
            <Typography variant="subtitle1">{toJalali(rowData?.createdAt)}</Typography>
          </Stack>
          <Stack
            direction="column"
            sx={{
              width: '50%',
              gap: 0.5,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Typography variant="caption" color={theme.palette.grey[500]}>
              {t('national-code')}
            </Typography>
            <Typography variant="subtitle1">{rowData.nationalCode || '-'}</Typography>
          </Stack>
        </Stack>
        <Divider />
        <Stack
          direction="column"
          sx={{
            gap: 1,
            pt: 3,
          }}
        >
          <Typography variant="subtitle1">{imageLabel}</Typography>
          <ImageViewer src={imageUrl} title={imageLabel ?? undefined} />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Grid
          container
          spacing={1.5}
          sx={{
            alignItems: 'center',
            width: '100%',
          }}
        >
          <Can perm={assessPerm}>
            <Grid size="grow">
              <Button
                variant="soft"
                color="error"
                fullWidth
                startIcon={<XCircle color={theme.palette.error.main} />}
                onClick={onReject}
                size="large"
              >
                {t('reject')}
              </Button>
            </Grid>
            <Grid size="grow">
              <Button
                variant="soft"
                color="success"
                fullWidth
                startIcon={
                  !assessNationalCardLoading && !assessCommitmentLoading ? (
                    <CheckCircle2 color={theme.palette.success.main} />
                  ) : undefined
                }
                onClick={onSubmit}
                loading={assessNationalCardLoading || assessCommitmentLoading}
                size="large"
              >
                {t('confirm')}
              </Button>
            </Grid>
          </Can>
        </Grid>
      </DialogActions>
    </Dialog>
  );
};
