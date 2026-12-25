import type { FC } from 'react';

import {
  Box,
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from '@mui/material';

import { Dialog } from '@/components/dialog';

import { useTranslate } from '@/locales';

import { ScannedTable } from './scanned-table';
import { useScanBox } from './use-scan-box';

// ─────────────────────────────────────────────────────────────────────────────
// "افزودن آیتم جدید" — the bulk half of adding pieces to a vault. A box of
// pieces carries a QR of its contents; scanning it fills the review list, and
// confirming takes the pieces in and drops them into the vault chosen in the
// add-item modal.
//
// The list stays hidden until something has been scanned, so the dialog opens
// as just a camera.
// ─────────────────────────────────────────────────────────────────────────────

interface ScanBoxDialogProps {
  open: boolean;
  vaultId: string;
  onClose: () => void;
  /** Called after the pieces are vaulted, to close the add-item modal too. */
  onDone: () => void;
}

export const ScanBoxDialog: FC<ScanBoxDialogProps> = ({ open, vaultId, onClose, onDone }) => {
  const { t } = useTranslate('common');

  const { videoRef, rows, cameraError, removeRow, onSubmit, isSubmitting } = useScanBox({
    open,
    vaultId,
    onDone,
  });

  return (
    <Dialog fullWidth maxWidth="sm" open={open} onClose={onClose} className="ss02">
      <DialogTitle sx={{ m: 0, fontSize: '20px !important' }}>{t('add-new-item')}</DialogTitle>

      <DialogContent>
        <Stack sx={{ gap: 2, alignItems: 'center' }}>
          <Typography variant="body2" sx={{ color: 'text.secondary', textAlign: 'center' }}>
            {cameraError ? t(`camera-errors.${cameraError}`) : t('scan-barcode-hint')}
          </Typography>

          {/* Kept mounted even while the camera is failing — `qr-scanner` binds
              to this element, so unmounting it would leave nothing to retry on. */}
          <Box
            sx={{
              width: 1,
              height: 355,
              borderRadius: 1.5,
              overflow: 'hidden',
              bgcolor: 'grey.800',
            }}
          >
            <Box
              ref={videoRef}
              component="video"
              muted
              playsInline
              sx={{ width: 1, height: 1, objectFit: 'cover' }}
            />
          </Box>

          {!!rows.length && <ScannedTable rows={rows} onRemove={removeRow} />}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ justifyContent: 'end', flexWrap: 'wrap', gap: 1.5 }}>
        <Button type="button" variant="outlined" onClick={onClose}>
          {t('back')}
        </Button>
        <Button
          type="button"
          variant="contained"
          loading={isSubmitting}
          disabled={!rows.length}
          onClick={onSubmit}
        >
          {t('confirm-and-continue')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
