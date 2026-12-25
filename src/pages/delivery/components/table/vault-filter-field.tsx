import type { FC } from 'react';

import { MenuItem } from '@mui/material';

import { useTranslate } from '@/locales';

import { Field } from '@/components/hook-form';

import { useVaultsList } from '@/domains/delivery/hooks/useVaultsList';

// ─────────────────────────────────────────────────────────────────────────────
// The «خزانه» filter of the delivery-orders search form. Split out because it
// owns the vault-list request: an admin without `searchVaults` never renders
// this field, and the request goes away with it.
// ─────────────────────────────────────────────────────────────────────────────

export const VaultFilterField: FC = () => {
  const { t } = useTranslate();
  const { vaults, isLoading } = useVaultsList();

  return (
    <Field.Select name="vault_uuid" label={t('vault')} clearable disabled={isLoading}>
      <MenuItem value="" sx={{ display: 'none' }} />
      {vaults.map(({ name, id }) => (
        <MenuItem key={id} value={id}>
          {name}
        </MenuItem>
      ))}
    </Field.Select>
  );
};
