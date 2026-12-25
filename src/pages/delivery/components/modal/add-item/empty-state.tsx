import type { FC } from 'react';

import { ListX } from 'lucide-react';

import { Button, Stack, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';

import { SHEET_FLOW_PERMS } from '../generate-sheet/permissions';

// ─────────────────────────────────────────────────────────────────────────────
// Shown when no INITIATE piece exists at all — there is nothing to vault until
// pieces have been minted, so the only way forward is the bullion-sheet flow.
// ─────────────────────────────────────────────────────────────────────────────

interface EmptyStateProps {
  onCreateSheet: () => void;
}

export const EmptyState: FC<EmptyStateProps> = ({ onCreateSheet }) => {
  const { t } = useTranslate('common');

  return (
    <Stack
      sx={{
        gap: 1,
        py: 8,
        alignItems: 'center',
        justifyContent: 'center',
        color: 'text.disabled',
      }}
    >
      <ListX size={40} />

      <Typography variant="body1" sx={{ color: 'text.primary' }}>
        {t('no-pieces-to-add')}
      </Typography>
      <Typography variant="body2">{t('define-pieces-in-sheet-first')}</Typography>

      <Can allOf={SHEET_FLOW_PERMS}>
        <Button type="button" variant="outlined" sx={{ mt: 1 }} onClick={onCreateSheet}>
          {t('create-new-sheet')}
        </Button>
      </Can>
    </Stack>
  );
};
