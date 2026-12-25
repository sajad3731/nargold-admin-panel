import type { FC } from 'react';
import type { MappedOtcTradeDetail } from '@/domains/otc/mappers/otc-trade-detail.mapper';

import { Chip, Divider, Link, Stack, Typography } from '@mui/material';

import { toJalali } from '@/utils/date';

import { SideChipMapper, TradeStatusChipMapper } from '@/constants/chips';
import { useTranslate } from '@/locales';

import { CopyableText } from '@/components/copyable-text';
import { ShowCurrency } from '@/components/show-currency';
import { TChip } from '@/components/translated-chip';

import { marketLabel } from './detail-shared';
import { DetailRow } from '@/components/detail-row';
import { DiscountedCurrency } from '../discounted-currency';

interface SummarySectionProps {
  trade: MappedOtcTradeDetail;
  onOpenTrade?: (uuid: string) => void;
}

export const SummarySection: FC<SummarySectionProps> = ({ trade, onOpenTrade }) => {
  const { t } = useTranslate('common');

  const isBuy = trade.side_type === 'BUY';
  // Input is what the user provides; output is what they receive (the mismatch currency).
  const inputCurrency = isBuy ? trade.quote_currency : trade.base_currency;
  const outputCurrency = trade.mismatch_currency;

  return (
    <Stack
      direction="column"
      divider={<Divider />}
      sx={{
        rowGap: 1,
      }}
    >
      <DetailRow
        label={t('trade-side')}
        value={<TChip size="small" {...SideChipMapper[trade.side_type]} />}
      />
      <DetailRow
        label={t('status')}
        value={<TChip size="small" {...TradeStatusChipMapper[trade.status_type]} />}
      />
      <DetailRow
        label={t('strategy')}
        value={
          <Chip size="small" variant="outlined" label={t(`strategy-type.${trade.strategy_type}`)} />
        }
      />
      <DetailRow
        label={t('market')}
        value={marketLabel(
          trade.base_currency,
          trade.quote_currency,
          trade.base_currency_meta,
          trade.quote_currency_meta
        )}
      />
      <DetailRow label={t('date')} value={toJalali(trade.created_at, 'YYYY/MM/DD HH:mm') ?? '—'} />
      <DetailRow
        label={t('input-amount')}
        value={
          <ShowCurrency
            value={trade.input_amount}
            currencyType={inputCurrency}
            typographyProps={{ variant: 'caption' }}
          />
        }
      />
      <DetailRow
        label={t('output-amount')}
        value={
          <ShowCurrency
            value={trade.output_amount}
            currencyType={outputCurrency}
            typographyProps={{ variant: 'caption' }}
          />
        }
      />
      <DetailRow
        label={t('applied-price')}
        value={
          <ShowCurrency
            value={trade.applied_price}
            currencyType={trade.quote_currency}
            typographyProps={{ variant: 'caption' }}
          />
        }
      />
      <DetailRow
        label={t('market-price')}
        value={
          <ShowCurrency
            value={trade.market_price}
            currencyType={trade.quote_currency}
            typographyProps={{ variant: 'caption' }}
          />
        }
      />
      <DetailRow label={t('spread-rate')} value={`${trade.spread_rate}%`} />
      <DetailRow label={t('fee-rate')} value={`${trade.fee_rate}%`} />
      <DetailRow
        label={t('fee')}
        value={
          <DiscountedCurrency
            original={trade.fee_amount}
            discounted={trade.discounted_fee_amount}
            currencyType={trade.quote_currency}
            align="flex-end"
            typographyProps={{ variant: 'caption' }}
          />
        }
      />
      <DetailRow
        label={t('otc-provider-fee')}
        value={
          <ShowCurrency
            value={trade.provider_fee_amount}
            currencyType={trade.quote_currency}
            typographyProps={{ variant: 'caption' }}
          />
        }
      />
      <DetailRow
        label={t('total-value')}
        value={
          <ShowCurrency
            value={trade.total_value}
            currencyType={trade.quote_currency}
            typographyProps={{ variant: 'caption' }}
          />
        }
      />
      <DetailRow
        label={t('value-in-toman')}
        value={<ShowCurrency value={trade.value_in_irr} typographyProps={{ variant: 'caption' }} />}
      />
      {trade.external_trace_id ? (
        <DetailRow
          label={t('external-trace-id')}
          value={
            <CopyableText text={trade.external_trace_id}>
              <Typography variant="caption" dir="ltr" sx={{ cursor: 'pointer' }}>
                {trade.external_trace_id}
              </Typography>
            </CopyableText>
          }
        />
      ) : null}
      {trade.parent_otc_trade_uuid ? (
        <DetailRow
          label={t('otc-parent-trade')}
          value={
            onOpenTrade ? (
              <Link
                component="button"
                type="button"
                variant="caption"
                dir="ltr"
                onClick={() => onOpenTrade(trade.parent_otc_trade_uuid as string)}
              >
                {trade.parent_otc_trade_uuid.slice(0, 8)}…
              </Link>
            ) : (
              <Typography variant="caption" dir="ltr">
                {trade.parent_otc_trade_uuid.slice(0, 8)}…
              </Typography>
            )
          }
        />
      ) : null}
    </Stack>
  );
};
