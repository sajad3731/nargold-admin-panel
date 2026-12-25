import { SquarePen } from 'lucide-react';
import { type FC } from 'react';

import { Box, Button, IconButton, Paper, Stack } from '@mui/material';

import { useTranslate } from '@/locales';

import type { TopBoxProps } from './types';

export const TopBox: FC<TopBoxProps> = ({ mode, rightSection, onCancel, onEdit, inProgress }) => {
  const { t } = useTranslate();

  const actionsRender = () => {
    switch (mode) {
      case 'CREATE':
        return (
          <>
            <Button variant="contained" onClick={onCancel} disabled={inProgress}>
              {t('cancel')}
            </Button>
            <Button type="submit" variant="outlined" loading={inProgress}>
              {t('create-market')}
            </Button>
          </>
        );
      case 'EDIT':
        return (
          <>
            <Button variant="contained" onClick={onCancel} disabled={inProgress}>
              {t('cancel')}
            </Button>
            <Button type="submit" variant="outlined" loading={inProgress}>
              {t('save-changes')}
            </Button>
          </>
        );
      default:
        // No handler → no affordance: callers gate editing by withholding
        // `onEdit` (e.g. when the admin lacks the update permission).
        return onEdit ? (
          <IconButton onClick={onEdit}>
            <SquarePen strokeWidth={1} />
          </IconButton>
        ) : null;
    }
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Stack
        direction={mode ? { xs: 'column', sm: 'row' } : 'row'}
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 4,
        }}
      >
        {rightSection ? rightSection : <Box />}
        <Stack
          direction="row"
          sx={{
            gap: 1,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {actionsRender()}
        </Stack>
      </Stack>
    </Paper>
  );
};
