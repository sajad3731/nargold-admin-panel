import type { FC } from 'react';
import type { FormValues } from './schema';

import { useFormContext } from 'react-hook-form';

import { Button, Grid } from '@mui/material';

import { useHasActiveFormFilters } from '@/hooks/use-has-active-form-filters';

import { DELIVERY_STATUS, METAL_TYPE } from '@/constants/selects';
import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { Field } from '@/components/hook-form';

import { defaultValues } from './schema';
import { VaultFilterField } from './vault-filter-field';

// ----------------------------------------------------------------------

interface SearchFormProps {
  /** Drop the status picker on lists that pin the status themselves (the
   *  pending-requests queue), where the filter would have no effect. */
  hideStatus?: boolean;
}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = ({ hideStatus }) => {
  const { t } = useTranslate();

  const { reset } = useFormContext<FormValues>();
  const hasActiveFilters = useHasActiveFormFilters(defaultValues);

  return (
    <Grid
      container
      spacing={2}
      sx={{
        justifyContent: { xs: 'center', sm: 'space-evenly', md: 'start' },
        alignItems: 'start',
        p: 2,
      }}
    >
      {/* -------- Search -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3, lg: 2 }}>
        <Field.Text name="search" label={t('search')} clearable />
      </Grid>
      {/* -------- Vaults -------- */}
      <Can perm={PERM.searchVaultsApiV1AdminDeliveryVaultsGet}>
        <Grid size={{ xs: 6, md: 3, lg: 2 }}>
          <VaultFilterField />
        </Grid>
      </Can>
      {/* -------- Metal Type -------- */}
      <Grid size={{ xs: 6, md: 3, lg: 2 }}>
        <Field.MultiSelect
          name="metal_types"
          label={t('genre')}
          clearable
          options={METAL_TYPE.map(({ label, value }) => ({
            value,
            label: t(label),
          }))}
        />
      </Grid>
      {/* -------- Status -------- */}
      {!hideStatus && (
        <Grid size={{ xs: 6, md: 3, lg: 2 }}>
          <Field.MultiSelect
            name="status_types"
            label={t('status')}
            clearable
            options={DELIVERY_STATUS.map(({ label, value }) => ({
              value,
              label: t(label),
            }))}
          />
        </Grid>
      )}
      {/* -------- Request date -------- */}
      <Grid size={{ xs: 12, md: 4.5, lg: 4 }}>
        <Field.DateRangePicker
          startName="request_date_from"
          endName="request_date_to"
          startLabel={`${t('request-date')} (${t('from')})`}
          endLabel={`${t('request-date')} (${t('to')})`}
          clearable
        />
      </Grid>
      {/* -------- Delivery date -------- */}
      <Grid size={{ xs: 12, md: 4.5, lg: 4 }}>
        <Field.DateRangePicker
          startName="delivery_date_from"
          endName="delivery_date_to"
          startLabel={`${t('delivery-date')} (${t('from')})`}
          endLabel={`${t('delivery-date')} (${t('to')})`}
          clearable
        />
      </Grid>
      {/* -------- Reset Button -------- */}
      <Grid size={{ xs: 6, md: 3, lg: 2 }}>
        <Button
          fullWidth
          variant="contained"
          size="large"
          disabled={!hasActiveFilters}
          onClick={() => {
            reset(defaultValues);
          }}
          sx={{ mt: 0.5 }}
        >
          {t('remove-all-filters')}
        </Button>
      </Grid>
    </Grid>
  );
};
