import type { FC } from 'react';
import type { MappedOtcTradeDetail } from '@/domains/otc/mappers/otc-trade-detail.mapper';

import { ChevronDown } from 'lucide-react';

import {
  Stack,
  Divider,
  Accordion,
  Typography,
  AccordionDetails,
  AccordionSummary,
} from '@mui/material';

import { signedAmountSxColor } from '@/utils/ui';

import { useTranslate } from '@/locales';
import { SideChipMapper, TradeStatusChipMapper } from '@/constants/chips';

import { ShowCurrency } from '@/components/show-currency';
import { TChip } from '@/components/translated-chip';

import { AttemptsSection } from './attempts-section';
import { SettlementSection } from './settlement-section';
import { marketLabel } from './detail-shared';
import { DetailRow } from '@/components/detail-row';

interface ChildLegProps {
  child: MappedOtcTradeDetail;
}

export const ChildLeg: FC<ChildLegProps> = ({ child }) => {
  const { t } = useTranslate('common');
  const isBuy = child.side_type === 'BUY';
  const inputCurrency = isBuy ? child.quote_currency : child.base_currency;

  return (
    <Accordion disableGutters sx={{ flex: 1, minWidth: { xs: '100%', md: 280 } }}>
      <AccordionSummary expandIcon={<ChevronDown size={16} />}>
        <Stack
          direction="row"
          sx={{
            alignItems: 'center',
            gap: 1,
            flexWrap: 'wrap',
          }}
        >
          <TChip size="small" {...SideChipMapper[child.side_type]} />
          <Typography variant="caption">
            {marketLabel(
              child.base_currency,
              child.quote_currency,
              child.base_currency_meta,
              child.quote_currency_meta
            )}
          </Typography>
          <TChip size="small" {...TradeStatusChipMapper[child.status_type]} />
          {child.has_settlement ? (
            <ShowCurrency
              value={child.settlement?.mismatch_amount}
              currencyType={child.mismatch_currency}
              typographyProps={{
                variant: 'caption',
                sx: { color: signedAmountSxColor(child.mismatch_signed_number) },
              }}
            />
          ) : null}
        </Stack>
      </AccordionSummary>
      <AccordionDetails>
        <Stack
          direction="column"
          divider={<Divider />}
          sx={{
            rowGap: 1.5,
          }}
        >
          <Stack
            direction="column"
            sx={{
              rowGap: 1,
            }}
          >
            <DetailRow
              label={t('input-amount')}
              value={
                <ShowCurrency
                  value={child.input_amount}
                  currencyType={inputCurrency}
                  typographyProps={{ variant: 'caption' }}
                />
              }
            />
            <DetailRow
              label={t('output-amount')}
              value={
                <ShowCurrency
                  value={child.output_amount}
                  currencyType={child.mismatch_currency}
                  typographyProps={{ variant: 'caption' }}
                />
              }
            />
            <DetailRow
              label={t('applied-price')}
              value={
                <ShowCurrency
                  value={child.applied_price}
                  currencyType={child.quote_currency}
                  typographyProps={{ variant: 'caption' }}
                />
              }
            />
          </Stack>
          <SettlementSection trade={child} compact />
          <AttemptsSection
            attempts={child.attempts}
            quoteCurrency={child.quote_currency}
            baseCurrency={child.base_currency}
          />
        </Stack>
      </AccordionDetails>
    </Accordion>
  );
};
