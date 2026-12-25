import type { FC } from 'react';

import { Download } from 'lucide-react';

import { Button, DialogActions, DialogContent, DialogTitle, Typography } from '@mui/material';

import { Dialog, type DialogProps } from '@/components/dialog';

import { useTranslate } from '@/locales';

// ─────────────────────────────────────────────────────────────────────────────
// Success dialog shown after a sheet is generated — lets the admin download it.
// The file is built in the browser from the form (see ./intake-sheet); there is
// no server round-trip.
// ─────────────────────────────────────────────────────────────────────────────

interface DownloadSheetDialogProps extends Omit<DialogProps, 'onClose'> {
  onClose: () => void;
  onDownload: () => void;
}

export const DownloadSheetDialog: FC<DownloadSheetDialogProps> = ({
  onClose,
  onDownload,
  ...dialogProps
}) => {
  const { t } = useTranslate('common');

  return (
    <Dialog fullWidth maxWidth="xs" onClose={onClose} {...dialogProps}>
      <DialogTitle sx={{ m: 0, fontSize: '20px !important' }}>
        {t('download-pieces-sheet')}
      </DialogTitle>

      <DialogContent>
        <Typography variant="body2" color="text.secondary">
          {t('sheet-generated-download-message')}
        </Typography>
      </DialogContent>

      <DialogActions sx={{ gap: 1.5 }}>
        <Button variant="outlined" onClick={onClose}>
          {t('back')}
        </Button>
        <Button variant="contained" startIcon={<Download size={18} />} onClick={onDownload}>
          {t('download-sheet')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
