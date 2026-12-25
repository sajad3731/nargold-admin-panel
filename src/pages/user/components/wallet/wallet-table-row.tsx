import type { FC } from 'react';
import type { MappedUserAccounts } from '@/domains/accounts/mappers/search-user-accounts.mapper';

import { TableCell, TableRow, Typography } from '@mui/material';

import { addDecimalStrings } from '@/utils/number';

import { ShowCurrency } from '@/components/show-currency';
import { ShowWithLogo } from '@/components/show-with-logo';

// ----------------------------------------------------------------------

type WalletTableRowProps = {
  rowNumber: number;
  row: MappedUserAccounts;
  selected?: boolean;
  onSelectRow?: () => void;
  onRowAction?: () => void;
};

export const WalletTableRow: FC<WalletTableRowProps> = ({
  rowNumber,
  row,
  selected,
  onRowAction,
}) => {
  const isRial = row.currency === 'IRR';

  // IRR goes in as its code so ShowCurrency labels it toman in whole units; any
  // other currency falls back to its code when the meta carries no name.
  const currencyType = isRial ? 'IRR' : (row.currencyData?.name ?? row.currency);

  // Balances carry up to 18 decimals, so the two sides are added on their string
  // form — `Number()` would render a total like 0.30000000000000004 in the cell.
  const total = addDecimalStrings(row?.blocked, row?.available) ?? '0';

  return (
    <TableRow hover selected={selected} aria-checked={selected} tabIndex={-1} onClick={onRowAction}>
      {/* row */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>

      {/* رمزارز */}
      <TableCell align="left">
        <ShowWithLogo
          url={row.currencyData?.logo}
          code={row.currencyData?.code}
          name={row.currencyData?.name}
        />
      </TableCell>

      {/* دارایی کل */}
      <TableCell align="center">
        <ShowCurrency value={total} currencyType={currencyType} />
      </TableCell>

      {/* ارزش دارایی به تومان */}
      <TableCell align="center">
        <ShowCurrency value={row.value_in_irr} />
      </TableCell>
    </TableRow>
  );
};
