import type { FC } from 'react';

import { useFormContext, useWatch } from 'react-hook-form';

import { Chip, Stack, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { Field } from '@/components/hook-form';
import type { SwitchRowProps } from './types';

// ─────────────────────────────────────────────────────────────────────────────
// A bordered row for one boolean setting in the vault form: the label sits
// on the (RTL) right, the switch plus a فعال/غیرفعال status chip on the left.
// ─────────────────────────────────────────────────────────────────────────────

export const SwitchRow: FC<SwitchRowProps> = ({ name, label }) => {
  const { t } = useTranslate('common');
  const { control } = useFormContext();
  const checked = !!useWatch({ control, name });

  return (
    <Stack
      direction="row"
      sx={{
        alignItems: 'center',
        justifyContent: 'space-between',
        px: 1.7,
        py: 2,
        borderRadius: 1,
        border: (theme) => `1px solid ${theme.palette.divider}`,
      }}
    >
      <Typography variant="body2">{label}</Typography>

      <Stack direction="row" sx={{ alignItems: 'center', columnGap: 1 }}>
        <Chip
          size="small"
          color={checked ? 'success' : 'default'}
          label={checked ? t('active') : t('not-active')}
        />
        <Field.Switch
          name={name}
          label={null}
          slotProps={{ wrapper: { sx: { display: 'flex' } } }}
        />
      </Stack>
    </Stack>
  );
};
