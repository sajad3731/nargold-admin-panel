import type { MappedSearchOtcTrades } from '@/domains/otc/mappers/search-otc-trades.mapper';
import type { FC } from 'react';

import { Button, Stack, TableCell, TableRow, Typography } from '@mui/material';

import { toJalali } from '@/utils/date';

import { TradeStatusChipMapper } from '@/constants/chips';
import { useTranslate } from '@/locales';

import { ShowCurrency } from '@/components/show-currency';
import { TChip } from '@/components/translated-chip';

import { DiscountedCurrency } from '../discounted-currency';

// ----------------------------------------------------------------------

type OtcTradesTableRowProps = {
  rowNumber: number;
  row: MappedSearchOtcTrades;
  onShowMoreDetails?: () => void;
  onShowTradeDetails?: () => void;
};

export const OtcTradesTableRow: FC<OtcTradesTableRowProps> = ({
  rowNumber,
  row,
  onShowMoreDetails,
  onShowTradeDetails,
}) => {
  const { t } = useTranslate('common');

  // There is no insurance on a SELL — its cell shows a dash, as the modal hides the row.
  const isBuy = row.side_type === 'BUY';

  // Unit price, fee, amount and total are all quote-currency figures (the mapper
  // already converted them, rial → toman for IRR). IRR goes in as its code
  // so ShowCurrency labels it toman in whole units; another quote falls back to
  // its code when the meta carries no name.
  const quoteUnit = row.is_quote_rial
    ? 'IRR'
    : (row.quote_currency_meta?.persian_name ?? row.quote_currency);

  return (
    <TableRow hover>
      {/* row */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>

      {/* product */}
      <TableCell align="left">
        <Typography variant="body2" noWrap>
          {row.base_currency_meta?.persian_name}
        </Typography>
      </TableCell>

      {/* weight */}
      <TableCell align="left">
        <ShowCurrency
          typographyProps={{
            variant: 'caption',
          }}
          stackProps={{
            sx: {
              justifyContent: 'start',
            },
          }}
          value={row?.weight}
          currencyType={t('gram')}
        />
      </TableCell>

      {/* unitPrice */}
      <TableCell align="left">
        <ShowCurrency
          value={row.unit_price}
          currencyType={quoteUnit}
          stackProps={{
            sx: {
              justifyContent: 'start',
            },
          }}
        />
      </TableCell>

      {/* fee — struck original over the discounted fee */}
      <TableCell align="left">
        <DiscountedCurrency
          original={row.fee_amount}
          discounted={row.discounted_fee_amount}
          currencyType={quoteUnit}
        />
      </TableCell>

      {/* fee in grams — struck original over the discounted fee */}
      <TableCell align="left">
        <DiscountedCurrency
          original={row.total_fee_in_grams}
          discounted={row.discounted_fee_in_grams}
          currencyType={t('gram')}
          typographyProps={{
            variant: 'caption',
          }}
        />
      </TableCell>

      {/* amount */}
      <TableCell align="left">
        <ShowCurrency
          value={row.amount}
          currencyType={quoteUnit}
          stackProps={{
            sx: {
              justifyContent: 'start',
            },
          }}
        />
      </TableCell>

      {/* insurance — always rial, BUY only */}
      <TableCell align="left">
        <ShowCurrency
          value={isBuy ? row.insurance_fee_amount : null}
          currencyType="IRR"
          stackProps={{
            sx: {
              justifyContent: 'start',
            },
          }}
        />
      </TableCell>

      {/* total — value ± discounted fee (+ insurance on a BUY) */}
      <TableCell align="left">
        <ShowCurrency
          value={row.final_total_amount}
          currencyType={quoteUnit}
          stackProps={{
            sx: {
              justifyContent: 'start',
            },
          }}
        />
      </TableCell>

      {/* status */}
      <TableCell align="center">
        <TChip {...TradeStatusChipMapper[row.status_type]} />
      </TableCell>

      {/* date */}
      <TableCell align="center">
        <Typography variant="body2">{toJalali(row.created_at)}</Typography>
      </TableCell>

      {/* actions */}
      <TableCell align="center" sx={{ minWidth: 220 }}>
        <Stack
          direction="row"
          sx={{
            alignItems: 'center',
            justifyContent: 'center',
            columnGap: 1,
          }}
        >
          <Button
            variant="outlined"
            size="small"
            onClick={onShowMoreDetails}
            sx={{ minWidth: 'fit-content' }}
          >
            {t('more-detail')}
          </Button>
          <Button
            variant="outlined"
            size="small"
            onClick={onShowTradeDetails}
            sx={{ minWidth: 'fit-content' }}
          >
            {t('trade-detail')}
          </Button>
        </Stack>
      </TableCell>
    </TableRow>
  );
};
