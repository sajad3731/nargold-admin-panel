import type { MappedSearchKyc } from '@/domains/verification/kyc/mappers/search-kyc.mapper';
import type { DialogProps } from '@/components/dialog';
import type { FC } from 'react';

import { DialogContent, DialogTitle, Divider, Stack, Typography, useTheme } from '@mui/material';

import { toJalali } from '@/utils/date';

import { useTranslate } from '@/locales';

import { Dialog } from '@/components/dialog';
import { ImageViewer } from '@/components/image-viewer';

interface KycViewModalProps extends DialogProps {
  data: MappedSearchKyc & {
    label?: string | null;
    imageLabel?: string | null;
    imageUrl?: string | null;
  };
}

export const KycViewModal: FC<KycViewModalProps> = ({ data, ...props }) => {
  const { t } = useTranslate('common');
  const theme = useTheme();

  const { label, imageLabel, imageUrl, ...rowData } = data;

  const modalCloseHandler = (e: any) => {
    if (!props.onClose) return;
    props.onClose(e, 'escapeKeyDown');
  };

  return (
    <Dialog {...props} className="ss02" onClose={modalCloseHandler}>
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
          direction={{ xs: 'column', sm: 'row' }}
          divider={
            <Divider
              flexItem
              orientation="vertical"
              sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
            />
          }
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
            <Typography variant="subtitle1">{toJalali(rowData.createdAt)}</Typography>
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
    </Dialog>
  );
};
