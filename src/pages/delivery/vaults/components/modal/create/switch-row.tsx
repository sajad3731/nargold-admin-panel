import type { FC } from 'react';

import { Stack, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { RHFEnumSwitchWrapper } from '@/components/rhf-enum-switch-wrapper';

import { VAULT_STATUS } from './schema';

// ─────────────────────────────────────────────────────────────────────────────
// A bordered row for one toggle in the vault form: the setting label sits on
// the (RTL) right, and the shared RHFEnumSwitchWrapper (switch + فعال/غیرفعال
// status label) on the left. The field is a VAULT_STATUS enum.
// ─────────────────────────────────────────────────────────────────────────────

type SwitchRowProps = {
  name: string;
  label: string;
};

export const SwitchRow: FC<SwitchRowProps> = ({ name, label }) => {
  const { t } = useTranslate('common');

  return (
    <Stack
      direction="row"
      sx={{
        alignItems: 'center',
        justifyContent: 'space-between',
        px: 2,
        py: 1.5,
        borderRadius: 1,
        border: (theme) => `1px solid ${theme.palette.divider}`,
      }}
    >
      <Typography variant="body2">{label}</Typography>

      <RHFEnumSwitchWrapper
        name={name}
        activeEnum={VAULT_STATUS.active}
        inactiveEnum={VAULT_STATUS.inactive}
        activeLabel={t('active')}
        inactiveLabel={t('not-active')}
        hideBorder
      />
    </Stack>
  );
};
