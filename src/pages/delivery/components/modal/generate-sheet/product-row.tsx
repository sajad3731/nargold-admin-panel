import type { MetalType } from '@/api/generated/api';
import type { FC, ReactNode } from 'react';

import { Trash2 } from 'lucide-react';
import { useFormContext, useWatch } from 'react-hook-form';

import { Box, IconButton, MenuItem, TableCell, TableRow } from '@mui/material';

import { useTranslate } from '@/locales';

import { Field } from '@/components/hook-form';

import { METAL_TYPE, PRODUCT_FORM_TYPE } from '@/constants/selects';

import { KARAT_OPTIONS, MAX_PIECES_PER_ROW } from './schema';

// ─────────────────────────────────────────────────────────────────────────────
// One editable product row inside the generate-sheet table.
//
// Form type / metal come from the generated enums; karat options depend on the
// selected metal; weight options are the distinct nominal weights of the
// product catalog (passed down from the modal hook).
// ─────────────────────────────────────────────────────────────────────────────

/**
 * A weight the catalog offers. `value` is the untruncated figure that reaches
 * the sheet (and the intake endpoint through it); `label` is the same weight cut
 * to the metal's display precision.
 */
export interface WeightOption {
  value: string;
  label: string;
}

interface ProductRowProps {
  index: number;
  weightOptions: WeightOption[];
  disableRemove: boolean;
  onRemove: () => void;
}

// A select that shows the "انتخاب کنید" placeholder while empty.
const PlaceholderSelect: FC<{
  name: string;
  placeholder: string;
  renderSelected?: (value: string) => ReactNode;
  children: ReactNode;
}> = ({ name, placeholder, renderSelected, children }) => (
  <Field.Select
    name={name}
    slotProps={{
      select: {
        displayEmpty: true,
        renderValue: (value: unknown) =>
          value ? (
            (renderSelected?.(String(value)) ?? String(value))
          ) : (
            <Box component="span" sx={{ color: 'text.disabled' }}>
              {placeholder}
            </Box>
          ),
      },
    }}
  >
    {children}
  </Field.Select>
);

export const ProductRow: FC<ProductRowProps> = ({
  index,
  weightOptions,
  disableRemove,
  onRemove,
}) => {
  const { t } = useTranslate('common');
  const { control, setValue } = useFormContext();

  const placeholder = t('please-select');

  const metalType = useWatch({ control, name: `products.${index}.metalType` }) as MetalType | '';
  const karatOptions = metalType ? KARAT_OPTIONS[metalType] : [];

  return (
    <TableRow>
      {/* ردیف */}
      <TableCell sx={{ width: 48, textAlign: 'center', color: 'text.secondary' }}>
        {index + 1}
      </TableCell>

      {/* نوع */}
      <TableCell sx={{ minWidth: 160 }}>
        <PlaceholderSelect
          name={`products.${index}.formType`}
          placeholder={placeholder}
          renderSelected={(value) => t(`product-form-types.${value}`)}
        >
          {PRODUCT_FORM_TYPE.map(({ value, label }) => (
            <MenuItem key={value} value={value}>
              {t(label)}
            </MenuItem>
          ))}
        </PlaceholderSelect>
      </TableCell>

      {/* جنس */}
      <TableCell sx={{ minWidth: 160 }}>
        <PlaceholderSelect
          name={`products.${index}.metalType`}
          placeholder={placeholder}
          renderSelected={(value) => t(`metal-types.${value}`)}
        >
          {METAL_TYPE.map(({ value, label }) => (
            <MenuItem
              key={value}
              value={value}
              // Karat scales differ per metal, so a stale karat is cleared.
              onClick={() => setValue(`products.${index}.karat`, '')}
            >
              {t(label)}
            </MenuItem>
          ))}
        </PlaceholderSelect>
      </TableCell>

      {/* وزن — the option's value is the raw catalog weight, so the selected
          row is labelled by looking its display figure back up. */}
      <TableCell sx={{ minWidth: 160 }}>
        <PlaceholderSelect
          name={`products.${index}.weight`}
          placeholder={placeholder}
          renderSelected={(value) =>
            `${weightOptions.find((option) => option.value === value)?.label ?? value} ${t('gram')}`
          }
        >
          {weightOptions.map(({ value, label }) => (
            <MenuItem key={value} value={value}>
              {label} {t('gram')}
            </MenuItem>
          ))}
        </PlaceholderSelect>
      </TableCell>

      {/* عیار */}
      <TableCell sx={{ minWidth: 160 }}>
        <PlaceholderSelect name={`products.${index}.karat`} placeholder={placeholder}>
          {karatOptions.map((karat) => (
            <MenuItem key={karat} value={String(karat)}>
              {karat}
            </MenuItem>
          ))}
        </PlaceholderSelect>
      </TableCell>

      {/* تعداد */}
      <TableCell sx={{ minWidth: 140 }}>
        {/* Clamped rather than left to fail validation: every piece becomes its
            own sheet line, so the cap is part of the input, not a surprise. */}
        <Field.NumberInput
          sx={{ width: 150 }}
          name={`products.${index}.count`}
          min={1}
          max={MAX_PIECES_PER_ROW}
        />
      </TableCell>

      {/* عملیات */}
      <TableCell sx={{ width: 72, textAlign: 'center' }}>
        <IconButton
          aria-label={t('delete')}
          color="error"
          disabled={disableRemove}
          onClick={onRemove}
        >
          <Trash2 size={18} />
        </IconButton>
      </TableCell>
    </TableRow>
  );
};
