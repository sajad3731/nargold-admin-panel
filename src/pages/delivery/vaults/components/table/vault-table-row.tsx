import type { FC } from 'react';

import { TableCell, TableRow, Typography } from '@mui/material';

import { ShowCurrency } from '@/components/show-currency';
import { TChip } from '@/components/translated-chip';
import { VaultsStatusChipMapper } from '@/constants/chips';
import type { MappedSearchVault } from '@/domains/delivery/mappers/search-vaults.mapper';
import { useTranslate } from '@/locales';

// ---------------------------------------------------------------------- //

type VaultsTableRowProps = {
  rowNumber: number;
  row: MappedSearchVault;
  onRowClick?: () => void;
};

export const VaultsTableRow: FC<VaultsTableRowProps> = ({ rowNumber, row, onRowClick }) => {
  const { t } = useTranslate();

  return (
    <TableRow
      hover
      onClick={() => {
        // Drop focus from the focusable SimpleBar scroll wrapper before the page
        // changes, so MUI doesn't apply aria-hidden to an element that still holds focus.
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
        onRowClick?.();
      }}
      sx={{ cursor: onRowClick ? 'pointer' : 'default' }}
    >
      {/* ردیف */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>
      {/* نام خزانه */}
      <TableCell align="left">
        <Typography variant="body2" sx={{ fontWeight: 'bold' }} noWrap>
          {row.name}
        </Typography>
      </TableCell>
      {/* نماینده */}
      <TableCell align="left">
        <Typography variant="body2" noWrap sx={{ color: 'text.secondary' }}>
          {row.representative_name ?? '-'}
        </Typography>
      </TableCell>
      {/* موجودی طلا (گرم) */}
      <TableCell align="left">
        <ShowCurrency
          value={row.gold_inventory_grams}
          currencyType={t('gram')}
          typographyProps={{
            sx: { fontWeight: 'bold' },
          }}
          stackProps={{
            sx: { justifyContent: 'start' },
          }}
        />
      </TableCell>
      {/* موجودی نقره (گرم) */}
      <TableCell align="left">
        <ShowCurrency
          value={row.silver_inventory_grams}
          currencyType={t('gram')}
          typographyProps={{
            sx: { fontWeight: 'bold' },
          }}
          stackProps={{
            sx: { justifyContent: 'start' },
          }}
        />
      </TableCell>
      {/* طلا رزرو (گرم) */}
      <TableCell align="left">
        <ShowCurrency
          value={row.gold_reserved_grams}
          currencyType={t('gram')}
          typographyProps={{
            sx: { color: 'text.secondary' },
          }}
          stackProps={{
            sx: { justifyContent: 'start' },
          }}
        />
      </TableCell>
      {/* نقره رزرو (گرم) */}
      <TableCell align="left">
        <ShowCurrency
          value={row.silver_reserved_grams}
          currencyType={t('gram')}
          typographyProps={{
            sx: { color: 'text.secondary' },
          }}
          stackProps={{
            sx: { justifyContent: 'start' },
          }}
        />
      </TableCell>
      {/* وضعیت */}
      <TableCell align="left">
        <TChip {...VaultsStatusChipMapper[row.status_type]} />
      </TableCell>
    </TableRow>
  );
};
