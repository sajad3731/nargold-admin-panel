import type { FC } from 'react';

import { DialogContent, DialogTitle, Divider, Stack } from '@mui/material';

import { useOtcTradeDetail } from '@/domains/otc/hooks/useOtcTradeDetail';
import { useTranslate } from '@/locales';

import { CopyableText } from '@/components/copyable-text';
import { Dialog } from '@/components/dialog';
import { DetailRow } from '@/components/detail-row';
import { LoadingSection } from '@/components/loading-section';
import { ShowCurrency } from '@/components/show-currency';
import { purityEquivalentLabelKey } from '@/constants/purity';
import { toJalali } from '@/utils/date';

import { DiscountedCurrency } from '../discounted-currency';

// ----------------------------------------------------------------------

interface TradeDetailsModalProps {
  open: boolean;
  otcTradeUuid: string | null;
  onClose: () => void;
}

export const TradeDetailsModal: FC<TradeDetailsModalProps> = ({ open, otcTradeUuid, onClose }) => {
  const { t } = useTranslate('common');

  const { data, isLoading } = useOtcTradeDetail(otcTradeUuid);

  const isBuy = data?.side_type === 'BUY';

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle sx={{ m: 0, pr: 6 }}>{t('trade')}</DialogTitle>
      <DialogContent dividers sx={{ position: 'relative' }}>
        <LoadingSection show={isLoading} />
        {/* TOP SECTION */}
        <Stack
          direction="column"
          divider={<Divider />}
          sx={{
            rowGap: 2,
            py: 2,
            px: 4,
            mb: 2,
            bgcolor: 'background.neutral',
            borderRadius: 2,
          }}
        >
          <DetailRow label={t('product')} value={data?.base_currency_meta?.persian_name} />
          <DetailRow label={t('status')} value={t(`trade-status.${data?.status_type}`)} />
          <DetailRow
            label={t('price-per-gram')}
            value={
              <ShowCurrency
                typographyProps={{
                  variant: 'caption',
                }}
                value={data?.applied_price}
                currencyType={data?.quote_currency}
              />
            }
          />
          <DetailRow
            label={isBuy ? t('received-amount') : t('payment-amount')}
            value={
              <ShowCurrency
                typographyProps={{
                  variant: 'caption',
                }}
                value={data?.weight}
                currencyType={t('gram')}
              />
            }
          />
          <DetailRow
            label={isBuy ? t('buy-amount') : t('sell-amount')}
            value={
              <ShowCurrency
                typographyProps={{
                  variant: 'caption',
                }}
                value={data?.amount}
                currencyType={data?.quote_currency}
              />
            }
          />
          <DetailRow
            label={isBuy ? t('buy-fee') : t('sell-fee')}
            value={
              <DiscountedCurrency
                typographyProps={{
                  variant: 'caption',
                }}
                original={data?.fee_amount}
                discounted={data?.discounted_fee_amount}
                currencyType={data?.quote_currency}
                align="flex-end"
              />
            }
          />
          {isBuy && (
            <DetailRow
              label={t('insurance-fee')}
              value={
                <ShowCurrency
                  typographyProps={{
                    variant: 'caption',
                  }}
                  value={data?.insurance_fee_amount}
                />
              }
            />
          )}
          <DetailRow
            label={isBuy ? t('total-paid-amount') : t('total-received-amount')}
            value={
              <ShowCurrency
                typographyProps={{
                  variant: 'caption',
                }}
                value={data?.final_total_amount}
                currencyType={data?.quote_currency}
              />
            }
          />
          <DetailRow label={t('caliber')} value={data?.base_currency_meta?.karat} />
          {data?.purity_reference && (
            <DetailRow
              label={t(purityEquivalentLabelKey(data.purity_reference))}
              value={
                <ShowCurrency
                  typographyProps={{
                    variant: 'caption',
                  }}
                  value={data?.purity_equivalent_weight}
                  currencyType={t('gram')}
                />
              }
            />
          )}
          <DetailRow
            label={t('transaction-code')}
            value={
              <CopyableText
                typographyProps={{
                  dir: 'ltr',
                }}
                copyableText={data?.otc_trade_uuid}
                text={data?.otc_trade_uuid}
              />
            }
          />
          <DetailRow label={t('date')} value={toJalali(data?.created_at)} />
          <DetailRow
            label={t('invoice-number')}
            value={
              <CopyableText
                typographyProps={{
                  dir: 'ltr',
                }}
                copyableText={data?.trade_number}
                text={data?.trade_number}
              />
            }
          />
          <DetailRow label={t('buy-or-sell')} value={t(`trade-sides.${data?.side_type}`)} />
          <DetailRow label={t('kind')} value={t(`order-types.${data?.order_type}`)} />
          <DetailRow
            label={t('total-fee-in-grams')}
            value={
              <DiscountedCurrency
                typographyProps={{
                  variant: 'caption',
                }}
                original={data?.total_fee_in_grams}
                discounted={data?.discounted_fee_in_grams}
                currencyType={t('gram')}
                align="flex-end"
              />
            }
          />
        </Stack>
      </DialogContent>
    </Dialog>
  );
};
