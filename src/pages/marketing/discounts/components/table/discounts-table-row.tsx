import type { MappedSearchDiscounts } from '@/domains/discounts/mappers/search-discounts.mapper';
import type { FC } from 'react';

import { TableCell, TableRow, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { CopyableText } from '@/components/copyable-text';
import { ShowCurrency } from '@/components/show-currency';
import { TChip } from '@/components/translated-chip';
import { BooleanChipMapper } from '@/constants/chips';
import { toJalali } from '@/utils/date';

// ---------------------------------------------------------------------- //

type DiscountsTableRowProps = {
  rowNumber: number;
  row: MappedSearchDiscounts;
  onRowClick?: () => void;
  onActionBtnClick?: () => void;
};

export const DiscountsTableRow: FC<DiscountsTableRowProps> = ({ rowNumber, row, onRowClick }) => {
  const { t } = useTranslate('common');

  const isPercent = row.discount_type === 'PERCENTAGE';

  return (
    <TableRow
      hover
      onClick={(e) => {
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
        onRowClick?.();
      }}
      sx={{ cursor: 'pointer' }}
    >
      {/* row */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>
      {/* code */}
      <TableCell align="left">
        <CopyableText text={row.code} />
      </TableCell>
      {/* creation-date */}
      <TableCell align="left">
        <Typography variant="body2" dir="ltr">
          {toJalali(row.valid_from)}
        </Typography>
      </TableCell>
      {/* end-date */}
      <TableCell align="left">
        <Typography variant="body2" dir="ltr">
          {toJalali(row.valid_until)}
        </Typography>
      </TableCell>
      {/* usage-frequency */}
      <TableCell align="center">
        <Typography variant="body2">{t(`discount-usage.${row.usage_type}`)}</Typography>
      </TableCell>
      {/* buy-or-sell */}
      <TableCell align="center">
        {row?.applies_to_side && (
          <Typography variant="body2">
            {t(`trade-sides.${row.applies_to_side.toUpperCase()}`)}
          </Typography>
        )}
      </TableCell>
      {/* discount-percentage */}
      <TableCell align="center">
        {isPercent ? (
          <Typography variant="body2" dir="ltr">
            {row.value}%
          </Typography>
        ) : (
          <ShowCurrency value={row.value} />
        )}
      </TableCell>
      {/* users */}
      <TableCell align="center">
        <Typography variant="body2" dir="ltr">
          {t(`discount-user-access-types.${row.user_access_type}`)}
        </Typography>
      </TableCell>
      {/* status */}
      <TableCell align="center">
        <TChip {...BooleanChipMapper[String(row.is_active)]} />
      </TableCell>
    </TableRow>
  );
};
