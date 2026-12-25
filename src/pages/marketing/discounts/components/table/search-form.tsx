import type { FC } from 'react';
import type { FormValues } from '../../schema';

import { useFormContext } from 'react-hook-form';

import { Button, Grid, MenuItem } from '@mui/material';

import { useHasActiveFormFilters } from '@/hooks/use-has-active-form-filters';

import { ACTIVE_STATUS, DISCOUNT_TYPE } from '@/constants/selects';
import { useTranslate } from '@/locales';

import { Field } from '@/components/hook-form';

import { defaultValues } from '../../schema';

// ----------------------------------------------------------------------

interface SearchFormProps {}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = () => {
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
      <Grid size={{ xs: 12, sm: 6, md: 3, lg: 3 }}>
        <Field.Text name="search" label={t('search')} clearable />
      </Grid>
      {/* -------- Discount Type -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3, lg: 3 }}>
        <Field.Select name="discount_type" label={t('discount-type')} clearable>
          <MenuItem value="" sx={{ display: 'none' }} />
          {DISCOUNT_TYPE.map(({ label, value }, index) => (
            <MenuItem
              tabIndex={index}
              key={`discount_type select - ${value + index}`}
              value={value}
            >
              {t(label)}
            </MenuItem>
          ))}
        </Field.Select>
      </Grid>
      {/* -------- Status -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3, lg: 3 }}>
        <Field.Select name="is_active" label={t('status')} clearable>
          <MenuItem value="" sx={{ display: 'none' }} />
          {ACTIVE_STATUS.map(({ label, value }, index) => (
            <MenuItem tabIndex={index} key={`is_active select - ${value + index}`} value={value}>
              {t(label)}
            </MenuItem>
          ))}
        </Field.Select>
      </Grid>
      {/* -------- Reset Button -------- */}
      {/* <Grid size={{ xs: 12, sm: 6, md: 3, lg: 3 }}>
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
      </Grid> */}
      {/* -------- Reset Button -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3, lg: 3 }}>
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
