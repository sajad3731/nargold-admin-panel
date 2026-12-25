import type { FC } from 'react';
import type { MappedOtcTradeDetail } from '@/domains/otc/mappers/otc-trade-detail.mapper';

import { Box, Stack, Divider, Typography } from '@mui/material';

import { toJalali } from '@/utils/date';
import { signedAmountSxColor } from '@/utils/ui';

import { useTranslate } from '@/locales';

import { ShowCurrency } from '@/components/show-currency';
import { DetailRow } from '@/components/detail-row';

interface SettlementSectionProps {
  trade: MappedOtcTradeDetail;
  /** Smaller heading/spacing for the compact child rendering. */
  compact?: boolean;
}

export const SettlementSection: FC<SettlementSectionProps> = ({ trade, compact = false }) => {
  const { t } = useTranslate('common');
  const { settlement, quote_currency, mismatch_currency, mismatch_signed_number } = trade;

  return (
    <Stack
      direction="column"
      sx={{
        rowGap: 1,
      }}
    >
      <Typography variant={compact ? 'caption' : 'subtitle2'}>{t('otc-settlement')}</Typography>
      {!settlement ? (
        <Typography
          variant="caption"
          sx={{
            color: 'text.disabled',
          }}
        >
          {t('otc-no-settlement')}
        </Typography>
      ) : (
        <Stack
          direction="column"
          divider={<Divider />}
          sx={{
            rowGap: 1,
          }}
        >
          <DetailRow
            label={t('otc-mismatch')}
            value={
              <ShowCurrency
                value={settlement.mismatch_amount}
                currencyType={mismatch_currency}
                typographyProps={{
                  variant: 'caption',
                  sx: { color: signedAmountSxColor(mismatch_signed_number) },
                }}
              />
            }
          />
          <DetailRow
            label={t('otc-spread-income')}
            value={
              <ShowCurrency
                value={settlement.spread_income_amount}
                currencyType={quote_currency}
                typographyProps={{ variant: 'caption' }}
              />
            }
          />
          <DetailRow
            label={t('otc-fee-income')}
            value={
              <ShowCurrency
                value={settlement.fee_income_amount}
                currencyType={quote_currency}
                typographyProps={{ variant: 'caption' }}
              />
            }
          />
          <DetailRow
            label={t('otc-provider-cost')}
            value={
              <ShowCurrency
                value={settlement.provider_cost_amount}
                currencyType={quote_currency}
                typographyProps={{ variant: 'caption' }}
              />
            }
          />

          <Stack
            direction="row"
            sx={{
              gap: 2,
              justifyContent: 'space-between',
            }}
          >
            <Stack
              sx={{
                flex: 1,
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  color: 'text.secondary',
                }}
              >
                {t('otc-gross-profit')}
              </Typography>
              <ShowCurrency
                value={settlement.gross_profit_amount}
                currencyType={quote_currency}
                stackProps={{ sx: { justifyContent: 'flex-start' } }}
              />
            </Stack>
            <Box sx={{ width: '1px', bgcolor: 'divider' }} />
            <Stack
              sx={{
                flex: 1,
                alignItems: 'flex-end',
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  color: 'text.secondary',
                }}
              >
                {t('otc-net-profit')}
              </Typography>
              <ShowCurrency
                value={settlement.net_profit_amount}
                currencyType={quote_currency}
                typographyProps={{ variant: 'subtitle2', color: 'primary.main' }}
                stackProps={{ sx: { justifyContent: 'flex-end' } }}
              />
            </Stack>
          </Stack>

          <Typography
            variant="caption"
            sx={{
              color: 'text.disabled',
            }}
          >
            {t('otc-settled-by')}: {settlement.settled_by ?? '—'}
            {settlement.settled_at
              ? ` · ${toJalali(settlement.settled_at, 'YYYY/MM/DD HH:mm')}`
              : ''}
          </Typography>
        </Stack>
      )}
    </Stack>
  );
};
