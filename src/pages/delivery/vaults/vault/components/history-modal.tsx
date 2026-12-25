import type { FC } from 'react';

import { DialogContent, DialogTitle } from '@mui/material';

import { Dialog } from '@/components/dialog';

import { useTranslate } from '@/locales';

import { HistoryContainer } from '@/pages/delivery/components/history';

// ─────────────────────────────────────────────────────────────────────────────
// The vault page's "تاریخچه" button — the shared history section in a dialog,
// scoped to the vault in the route.
// ─────────────────────────────────────────────────────────────────────────────

interface HistoryModalProps {
  open: boolean;
  vaultId?: string;
  onClose: () => void;
}

export const HistoryModal: FC<HistoryModalProps> = ({ open, vaultId, onClose }) => {
  const { t } = useTranslate('common');

  return (
    <Dialog
      fullWidth
      maxWidth="lg"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          sx: { minWidth: { xs: '90%', sm: '80%' } },
        },
      }}
    >
      <DialogTitle sx={{ m: 0, fontSize: '20px !important' }}>{t('vault-history')}</DialogTitle>

      <DialogContent sx={{ px: 0 }}>
        <HistoryContainer vaultId={vaultId} disableSurface />
      </DialogContent>
    </Dialog>
  );
};

export default HistoryModal;
