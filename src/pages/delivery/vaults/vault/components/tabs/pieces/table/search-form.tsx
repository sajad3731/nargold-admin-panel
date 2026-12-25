import type { FC } from 'react';

import { Button, Grid, MenuItem } from '@mui/material';

import { useTranslate } from '@/locales';

import { Field } from '@/components/hook-form';
import {
  METAL_TYPE,
  PHYSICAL_PIECE_STATUS,
  PIECE_KARAT,
  PIECE_WEIGHT_GRAMS,
  PRODUCT_FORM_TYPE,
} from '@/constants/selects';
import { useHasActiveFormFilters } from '@/hooks/use-has-active-form-filters';
import { useFormContext, useWatch } from 'react-hook-form';
import { defaultValues, type FormValues } from './schema';

// ----------------------------------------------------------------------
interface SearchFormProps {}

/**
 * The weight / karat lists are hand-maintained, but the value can also arrive
 * from a موجودی drill-down (or a hand-edited URL) — so a value that is not on
 * the list is added to it rather than dropped. Without this the Select would
 * render blank while the filter was in fact applied.
 */
const withValue = (options: { value: string; label: string }[], value?: string) =>
  !value || options.some((option) => option.value === value)
    ? options
    : [...options, { value, label: value }];

// ----------------------------------------------------------------------

export const PiecesSearchForm: FC<SearchFormProps> = () => {
  const { t } = useTranslate();

  const { reset, control } = useFormContext<FormValues>();
  const hasActiveFilters = useHasActiveFormFilters(defaultValues);

  const weightValue = useWatch({ control, name: 'nominal_weight_grams' });
  const karatValue = useWatch({ control, name: 'karat' });

  return (
    <Grid container spacing={2} sx={{ alignItems: 'start', p: 2 }}>
      {/* -------- Serial (the endpoint has no free-text search) -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
        <Field.Text name="serial_number" label={t('serial')} clearable />
      </Grid>
      {/* -------- Form type -------- */}
      <Grid size={{ xs: 6, sm: 4, md: 2.4 }}>
        <Field.MultiSelect
          name="form_types"
          label={t('type')}
          clearable
          options={PRODUCT_FORM_TYPE.map(({ label, value }) => ({ value, label: t(label) }))}
        />
      </Grid>
      {/* -------- Metal type -------- */}
      <Grid size={{ xs: 6, sm: 4, md: 2.4 }}>
        <Field.MultiSelect
          name="metal_types"
          label={t('genre')}
          clearable
          options={METAL_TYPE.map(({ label, value }) => ({ value, label: t(label) }))}
        />
      </Grid>
      {/* -------- Weight (single exact match) -------- */}
      <Grid size={{ xs: 6, sm: 4, md: 2.4 }}>
        <Field.Select name="nominal_weight_grams" label={t('weight')} clearable>
          <MenuItem value="" sx={{ display: 'none' }} />
          {withValue(PIECE_WEIGHT_GRAMS, weightValue).map(({ label, value }) => (
            <MenuItem key={value} value={value}>
              {`${label} ${t('gram')}`}
            </MenuItem>
          ))}
        </Field.Select>
      </Grid>
      {/* -------- Karat (single exact match) -------- */}
      <Grid size={{ xs: 6, sm: 4, md: 2.4 }}>
        <Field.Select name="karat" label={t('caliber')} clearable>
          <MenuItem value="" sx={{ display: 'none' }} />
          {withValue(PIECE_KARAT, karatValue).map(({ label, value }) => (
            <MenuItem key={value} value={value}>
              {label}
            </MenuItem>
          ))}
        </Field.Select>
      </Grid>
      {/* -------- Status -------- */}
      <Grid size={{ xs: 6, sm: 4, md: 2.4 }}>
        <Field.MultiSelect
          name="status_types"
          label={t('status')}
          clearable
          options={PHYSICAL_PIECE_STATUS.map(({ label, value }) => ({ value, label: t(label) }))}
        />
      </Grid>
      {/* -------- Intake date -------- */}
      <Grid size={{ xs: 12, sm: 8, md: 4.8 }}>
        <Field.DateRangePicker
          startName="intake_at_from"
          endName="intake_at_to"
          startLabel={`${t('entry-date')} (${t('from')})`}
          endLabel={`${t('entry-date')} (${t('to')})`}
          clearable
        />
      </Grid>
      {/* -------- Exit date -------- */}
      <Grid size={{ xs: 12, sm: 8, md: 4.8 }}>
        <Field.DateRangePicker
          startName="exit_at_from"
          endName="exit_at_to"
          startLabel={`${t('exit-date')} (${t('from')})`}
          endLabel={`${t('exit-date')} (${t('to')})`}
          clearable
        />
      </Grid>
      {/* -------- Reset Button -------- */}
      <Grid size={{ xs: 6, sm: 4, md: 2.4 }}>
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
