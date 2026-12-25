import type { FC } from 'react';

import { useFormContext } from 'react-hook-form';

import { Button, Grid, MenuItem } from '@mui/material';

import { useTranslate } from '@/locales';

import { Field } from '@/components/hook-form';
import { VAULT_TRANSFER_STATUS } from '@/constants/selects';
import { useHasActiveFormFilters } from '@/hooks/use-has-active-form-filters';

import { transferDefaultValues, type TransferFormValues } from './schema';

// ----------------------------------------------------------------------

interface TransferSearchFormProps {
  /** Source / destination options. Omitted in the vault-scoped modal, which
   *  already fixes both sides to the route's vault. */
  vaultOptions?: { value: string; label: string }[];
}

export const TransferSearchForm: FC<TransferSearchFormProps> = ({ vaultOptions }) => {
  const { t } = useTranslate();

  const { reset } = useFormContext<TransferFormValues>();
  const hasActiveFilters = useHasActiveFormFilters(transferDefaultValues);

  return (
    <Grid container spacing={2} sx={{ alignItems: 'start', p: 2 }}>
      {/* -------- Free text (transferor name) -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 2.4 }}>
        <Field.Text name="search" label={t('transferor')} clearable />
      </Grid>
      {/* -------- Status -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 2.4 }}>
        <Field.MultiSelect
          name="status_types"
          label={t('status')}
          clearable
          options={VAULT_TRANSFER_STATUS.map(({ label, value }) => ({ value, label: t(label) }))}
        />
      </Grid>
      {/* -------- Source / destination vault -------- */}
      {!!vaultOptions && (
        <>
          <Grid size={{ xs: 12, sm: 4, md: 2.4 }}>
            <Field.Select name="source_vault_uuid" label={t('source-vault')} clearable>
              <MenuItem value="" sx={{ display: 'none' }} />
              {vaultOptions.map(({ label, value }) => (
                <MenuItem key={value} value={value}>
                  {label}
                </MenuItem>
              ))}
            </Field.Select>
          </Grid>
          <Grid size={{ xs: 12, sm: 4, md: 2.4 }}>
            <Field.Select name="destination_vault_uuid" label={t('destination-vault')} clearable>
              <MenuItem value="" sx={{ display: 'none' }} />
              {vaultOptions.map(({ label, value }) => (
                <MenuItem key={value} value={value}>
                  {label}
                </MenuItem>
              ))}
            </Field.Select>
          </Grid>
        </>
      )}
      {/* -------- Reset -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 2.4 }}>
        <Button
          fullWidth
          variant="contained"
          size="large"
          disabled={!hasActiveFilters}
          onClick={() => reset(transferDefaultValues)}
          sx={{ mt: 0.5 }}
        >
          {t('remove-all-filters')}
        </Button>
      </Grid>
    </Grid>
  );
};
