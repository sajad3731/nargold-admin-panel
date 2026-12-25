import type { FC } from 'react';
import type { MappedOtcTradeDetail } from '@/domains/otc/mappers/otc-trade-detail.mapper';
import type { MappedSearchOtcTrades } from '@/domains/otc/mappers/search-otc-trades.mapper';

import { LoaderCircle } from 'lucide-react';

import { Box, Chip, TableCell, TableRow, Typography } from '@mui/material';

import { signedAmountSxColor } from '@/utils/ui';
import { toJalali } from '@/utils/date';

import { SideChipMapper, TradeStatusChipMapper } from '@/constants/chips';

import { CopyableText } from '@/components/copyable-text';
import { TChip } from '@/components/translated-chip';

import { ShowCurrency } from '@/components/show-currency';
import { useTranslate } from '@/locales';
import { marketLabel } from '@/pages/user/components/trades/components/detail/detail-shared';

// ----------------------------------------------------------------------

const Spinner: FC = () => (
  <Box
    sx={{
      display: 'inline-flex',
      animation: 'otc-spin 1s linear infinite',
      '@keyframes otc-spin': { to: { transform: 'rotate(360deg)' } },
    }}
  >
    <LoaderCircle size={14} />
  </Box>
);

type SettlementDetailQuery = { isLoading: boolean; data?: MappedOtcTradeDetail } | undefined;

type SettlementsTableRowProps = {
  row: MappedSearchOtcTrades;
  rowNumber: number;
  settlementsEnabled: boolean;
  detailQuery: SettlementDetailQuery;
  onRowAction: () => void;
};

export const SettlementsTableRow: FC<SettlementsTableRowProps> = ({
  row,
  rowNumber,
  settlementsEnabled,
  detailQuery,
  onRowAction,
}) => {
  const renderSettlement = (kind: 'mismatch' | 'net') => {
    if (!settlementsEnabled) return '-';
    if (detailQuery?.isLoading) return <Spinner />;
    const detail = detailQuery?.data;
    if (!detail || !detail.has_settlement) return '—';

    if (kind === 'mismatch') {
      return (
        <ShowCurrency
          value={detail.settlement?.mismatch_amount}
          currencyType={detail.mismatch_currency}
          typographyProps={{
            variant: 'body2',
            sx: { color: signedAmountSxColor(detail.mismatch_signed_number) },
          }}
        />
      );
    }
    return (
      <ShowCurrency
        value={detail.settlement?.net_profit_amount}
        currencyType={detail.quote_currency}
        typographyProps={{ variant: 'body2' }}
      />
    );
  };

  const { t } = useTranslate();

  // The currency each side is denominated in: paid (input) vs received (output).
  const inputCurrency = row.side_type === 'BUY' ? row.quote_currency : row.base_currency;
  const receivedCurrency = row.side_type === 'BUY' ? row.base_currency : row.quote_currency;

  return (
    <TableRow hover sx={{ cursor: 'pointer' }} onClick={onRowAction}>
      {/* row */}
      <TableCell>{rowNumber}</TableCell>

      {/* otc-trade-uuid */}
      <TableCell>
        <CopyableText text={row.otc_trade_uuid} tooltip />
      </TableCell>

      {/* user-uuid */}
      <TableCell>
        <CopyableText text={row.user_uuid} tooltip />
      </TableCell>

      {/* market */}
      <TableCell>
        <Typography variant="body2" noWrap>
          {marketLabel(
            row.base_currency,
            row.quote_currency,
            row.base_currency_meta,
            row.quote_currency_meta
          )}
        </Typography>
      </TableCell>

      {/* side */}
      <TableCell>
        <TChip size="small" {...SideChipMapper[row.side_type]} />
      </TableCell>

      {/* strategy */}
      <TableCell>
        <Chip size="small" variant="outlined" label={t(`strategy-type.${row.strategy_type}`)} />
      </TableCell>

      {/* status */}
      <TableCell>
        <TChip size="small" {...TradeStatusChipMapper[row.status_type]} />
      </TableCell>

      {/* input-amount */}
      <TableCell align="right" dir="rtl">
        <ShowCurrency value={row.input_amount} currencyType={inputCurrency} />
      </TableCell>

      {/* expected-output */}
      <TableCell align="right" dir="rtl">
        <ShowCurrency value={row.expected_output_amount} currencyType={receivedCurrency} />
      </TableCell>

      {/* actual-output */}
      <TableCell align="right" dir="rtl">
        <ShowCurrency value={row.output_amount} currencyType={receivedCurrency} />
      </TableCell>

      {/* mismatch */}
      <TableCell align="center">{renderSettlement('mismatch')}</TableCell>

      {/* net-profit */}
      <TableCell align="center">{renderSettlement('net')}</TableCell>

      {/* date */}
      <TableCell dir="ltr">
        <Typography variant="body2" noWrap>
          {toJalali(row.created_at, 'YYYY/MM/DD HH:mm')}
        </Typography>
      </TableCell>
    </TableRow>
  );
};
