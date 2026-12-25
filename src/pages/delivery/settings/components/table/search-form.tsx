import type { MetalType } from '@/api/generated/api';
import type { FC } from 'react';

import { Grid, MenuItem } from '@mui/material';

import { useTranslate } from '@/locales';

import { Field } from '@/components/hook-form';
import { METAL_KARAT, METAL_WEIGHT_GRAMS, PRODUCT_FORM_TYPE } from '@/constants/selects';
import { useFormContext, useWatch } from 'react-hook-form';
import type { FormValues } from './schema';

// ----------------------------------------------------------------------

type SearchFormProps = {
  /** The tab's metal — the وزن / عیار options are scoped to it. */
  metalType: MetalType;
  /**
   * Locked while the page's edit box is open: the fee inputs bind to positional
   * `settings.${index}` slots, so narrowing the result set mid-edit would point
   * them at different products.
   */
  disabled?: boolean;
};

/**
 * The weight / karat lists are hand-maintained, so a value the catalog holds but
 * the list does not is added to it rather than dropped — otherwise the Select
 * would render blank while the filter was in fact applied.
 */
const withValue = (options: { value: string; label: string }[], value?: string) =>
  !value || options.some((option) => option.value === value)
    ? options
    : [...options, { value, label: value }];

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = ({ metalType, disabled }) => {
  const { t } = useTranslate();

  const { control } = useFormContext<FormValues>();
  const weightValue = useWatch({ control, name: 'nominal_weight_grams' });
  const karatValue = useWatch({ control, name: 'karat' });

  return (
    <Grid
      container
      spacing={2}
      sx={{
        alignItems: 'start',
        p: 2,
      }}
    >
      {/* -------- نوع (form_types) -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <Field.MultiSelect
          name="form_types"
          label={t('type')}
          clearable
          disabled={disabled}
          options={PRODUCT_FORM_TYPE.map(({ label, value }) => ({ value, label: t(label) }))}
        />
      </Grid>
      {/* -------- وزن (single exact match) -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <Field.Select name="nominal_weight_grams" label={t('weight')} clearable disabled={disabled}>
          <MenuItem value="" sx={{ display: 'none' }} />
          {withValue(METAL_WEIGHT_GRAMS[metalType], weightValue).map(({ label, value }) => (
            <MenuItem key={value} value={value}>
              {`${label} ${t('gram')}`}
            </MenuItem>
          ))}
        </Field.Select>
      </Grid>
      {/* -------- عیار (single exact match) -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <Field.Select name="karat" label={t('caliber')} clearable disabled={disabled}>
          <MenuItem value="" sx={{ display: 'none' }} />
          {withValue(METAL_KARAT[metalType], karatValue).map(({ label, value }) => (
            <MenuItem key={value} value={value}>
              {label}
            </MenuItem>
          ))}
        </Field.Select>
      </Grid>
    </Grid>
  );
};
