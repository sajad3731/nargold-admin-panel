import type { FC } from 'react';

import { useFormContext } from 'react-hook-form';

import { Button, Grid } from '@mui/material';

import { useTranslate } from '@/locales';

import { Field } from '@/components/hook-form';
import { PIECE_MOVEMENT_TYPE } from '@/constants/selects';
import { useHasActiveFormFilters } from '@/hooks/use-has-active-form-filters';

import { entryExitDefaultValues, type EntryExitFormValues } from './schema';

// ----------------------------------------------------------------------

interface EntryExitSearchFormProps {
  /** Vault options for the scope filter. Omitted in the vault-scoped modal,
   *  where the vault is fixed by the route and the filter is hidden. */
  vaultOptions?: { value: string; label: string }[];
}

export const EntryExitSearchForm: FC<EntryExitSearchFormProps> = ({ vaultOptions }) => {
  const { t } = useTranslate();

  const { reset } = useFormContext<EntryExitFormValues>();
  const hasActiveFilters = useHasActiveFormFilters(entryExitDefaultValues);

  return (
    <Grid container spacing={2} sx={{ alignItems: 'start', p: 2 }}>
      {/* -------- Vault scope (all-vaults mode only) -------- */}
      {!!vaultOptions && (
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Field.MultiSelect
            name="vault_uuids"
            label={t('vault')}
            clearable
            options={vaultOptions}
          />
        </Grid>
      )}
      {/* -------- Movement type -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Field.MultiSelect
          name="movement_types"
          label={t('operation-type')}
          clearable
          options={PIECE_MOVEMENT_TYPE.map(({ label, value }) => ({ value, label: t(label) }))}
        />
      </Grid>
      {/* -------- Reset -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Button
          fullWidth
          variant="contained"
          size="large"
          disabled={!hasActiveFilters}
          onClick={() => reset(entryExitDefaultValues)}
          sx={{ mt: 0.5 }}
        >
          {t('remove-all-filters')}
        </Button>
      </Grid>
    </Grid>
  );
};
