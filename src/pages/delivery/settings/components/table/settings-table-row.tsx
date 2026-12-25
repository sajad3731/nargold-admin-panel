import type { MappedSearchDeliveryProduct } from '@/domains/delivery/mappers/search-delivery-products.mapper';
import type { FC } from 'react';

import { InputAdornment, TableCell, TableRow, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { Field } from '@/components/hook-form';
import { ShowCurrency } from '@/components/show-currency';

// ---------------------------------------------------------------------- //

type SettingsTableRowProps = {
  rowNumber: number;
  row: MappedSearchDeliveryProduct;
  /** Index of this row within the edit form's `settings` array. */
  index: number;
  /** When false, the fee input is read-only (view mode). */
  disabled?: boolean;
};

export const SettingsTableRow: FC<SettingsTableRowProps> = ({
  row,
  index,
  disabled = false,
  rowNumber,
}) => {
  const { t } = useTranslate('common');

  return (
    <TableRow hover>
      {/* ردیف */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>
      {/* نوع */}
      <TableCell align="left">
        <Typography variant="body2" noWrap>
          {t(`product-form-types.${row.physical_product_category.form_type}`)}
        </Typography>
      </TableCell>
      {/* وزن */}
      <TableCell align="left">
        <ShowCurrency
          value={row.nominal_weight_grams}
          currencyType={t('gram')}
          stackProps={{ sx: { justifyContent: 'start' } }}
        />
      </TableCell>
      {/* عیار */}
      <TableCell align="left">
        <Typography variant="body2" noWrap>
          {row.karat}
        </Typography>
      </TableCell>
      {/* کارمزد */}
      <TableCell align="center">
        <Field.Text
          name={`settings.${index}.makingFeePercent`}
          type="number"
          disabled={disabled}
          slotProps={{
            input: {
              endAdornment: <InputAdornment position="end">%</InputAdornment>,
            },
          }}
        />
      </TableCell>
    </TableRow>
  );
};
