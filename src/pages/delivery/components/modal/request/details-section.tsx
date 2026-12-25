import type { FC, ReactNode } from 'react';

import { Grid, Skeleton, Stack, Typography, type GridProps } from '@mui/material';

import { useTranslate } from '@/locales';

import { useRoles } from '@/auth/context/use-roles';
import { PERM } from '@/auth/permissions.generated';
import { ShowCurrency } from '@/components/show-currency';
import { TChip } from '@/components/translated-chip';
import { DeliveryStatusChipMapper } from '@/constants/chips';
import { useOrderPaymentSummary } from '@/domains/delivery/hooks/useOrderPaymentSummary';
import type { MappedDeliveryOrderDetail } from '@/domains/delivery/mappers/delivery-order-detail.mapper';
import { toJalali } from '@/utils/date';
import { fThousandSeparator } from '@/utils/number';

// Amounts are shown with their unit via <ShowCurrency>; start-aligned (RTL) and
// styled to match the other cell values (subtitle2).

const Info: FC<{ label: string; value: ReactNode; isLoading?: boolean }> = ({
  label,
  value,
  isLoading,
}) => (
  <Stack sx={{ gap: 0.75 }}>
    <Typography variant="caption" sx={{ color: 'text.secondary', textOverflow: 'ellipsis' }} noWrap>
      {label}
    </Typography>
    {typeof value === 'string' || typeof value === 'number' ? (
      isLoading ? (
        <Skeleton variant="text" width={100} />
      ) : (
        <Typography variant="subtitle2" sx={{ maxWidth: '100%', textOverflow: 'ellipsis' }} noWrap>
          {value}
        </Typography>
      )
    ) : (
      value
    )}
  </Stack>
);

const Card: FC<{ children: ReactNode }> = ({ children }) => (
  <Grid container spacing={2.5} sx={{ p: 2.5, borderRadius: 2, bgcolor: 'background.neutral' }}>
    {children}
  </Grid>
);

const Cell: FC<{
  label: string;
  value: ReactNode;
  size?: GridProps['size'];
  isLoading?: boolean;
}> = ({ label, value, size, isLoading }) => (
  <Grid size={size ? size : { xs: 6, sm: 4, md: 2 }}>
    <Info label={label} value={value} isLoading={isLoading} />
  </Grid>
);

interface DetailsSectionProps {
  detail: MappedDeliveryOrderDetail;
}

export const DetailsSection: FC<DetailsSectionProps> = ({ detail }) => {
  const { t } = useTranslate('common');
  const { can } = useRoles();

  // The breakdown is its own endpoint, so it is gated at the leaf that calls it:
  // the request goes away with the card rather than 403-ing on every open, and
  // the request info above stays readable without it.
  const canReadPaymentSummary = can(
    PERM.getDeliveryOrderPaymentSummaryApiV1AdminDeliveryOrdersOrderUuidPaymentSummaryGet
  );

  // The summary's `fee_grams` is a weight in the order's metal, which only the
  // order knows — the summary DTO names no metal of its own.
  const { data: paymentData, isLoading: paymentDataLoading } = useOrderPaymentSummary(
    detail.id,
    detail.metal_type,
    { query: { enabled: canReadPaymentSummary } }
  );

  const moneyProps = {
    stackProps: { sx: { justifyContent: 'flex-start' } },
    typographyProps: { variant: 'subtitle2' as const },
    isLoading: paymentDataLoading,
  };

  const status = DeliveryStatusChipMapper[detail.status_type];
  const gram = t('gram');

  const { user } = detail;
  const customerName = [user.first_name, user.last_name].filter(Boolean).join(' ') || '-';

  const summarySize = { xs: 6, sm: 4, md: 1.7 };

  // The reason *type* is the backend's answer; `reason_note` is the operator's
  // free text and only qualifies it. Either alone is shown when it is all there is.
  const reasonNote = detail.reason_note?.trim();
  const reasonParts = [
    detail.rejection_reason_type && t(`delivery-rejection-reasons.${detail.rejection_reason_type}`),
    detail.cancel_reason_type && t(`delivery-cancel-reasons.${detail.cancel_reason_type}`),
    reasonNote,
  ].filter(Boolean);

  const reason = reasonParts.length
    ? {
        label: detail.rejection_reason_type ? t('reject-reason') : t('cancellation-reason'),
        value: reasonParts.join(' — '),
      }
    : null;

  return (
    <Stack sx={{ gap: 2 }} className="ss02">
      {/* ── Request info ─────────────────────────────────────────────────── */}
      <Card>
        <Cell label={t('request-number')} value={detail.request_number} />
        <Cell label={t('customer-name')} value={customerName} />
        <Cell label={t('genre')} value={t(`metal-types.${detail.metal_type}`)} />
        <Cell label={t('number-of-pieces')} value={fThousandSeparator(detail.total_pieces)} />
        <Cell
          label={`${t('weight')} (${gram})`}
          value={fThousandSeparator(detail.total_product_grams)}
        />
        <Cell label={t('status')} value={<TChip {...status} />} />
        <Cell label={t('national-code')} value={user.national_code ?? '-'} />
        <Cell
          label={t('delivery-type')}
          value={t(`delivery-method-types.${detail.delivery_method_type}`)}
        />
        <Cell label={t('vault')} value={detail.fulfillment_vault?.name ?? '-'} />

        <Cell label={t('request-date')} value={toJalali(detail.created_at)} />
        {/* A rejected or canceled order explains itself where the delivery date
            would otherwise go — the enum says why, the note adds the detail. */}
        {reason ? (
          <Cell label={reason.label} value={reason.value} />
        ) : (
          <Cell
            label={t('delivery-date-title')}
            value={toJalali(detail.pickup_date ?? detail.delivered_at)}
          />
        )}
      </Card>

      {/* ── Payment summary ──────────────────────────────────────────────── */}
      {canReadPaymentSummary && (
        <Card>
          <Cell
            size={summarySize}
            label={t('payment-method')}
            // The only plain-text cell here, so it takes the same skeleton the
            // <ShowCurrency> cells below render from `moneyProps.isLoading`.
            isLoading={paymentDataLoading}
            value={
              paymentData ? t(`delivery-payment-methods.${paymentData.payment_method_type}`) : '-'
            }
          />
          <Cell
            size={summarySize}
            label={t('fee-toman')}
            value={<ShowCurrency value={paymentData?.fee_irr} {...moneyProps} />}
          />
          <Cell
            size={summarySize}
            label={t('fee-gram')}
            value={
              <ShowCurrency value={paymentData?.fee_grams} currencyType={gram} {...moneyProps} />
            }
          />
          <Cell
            size={summarySize}
            label={t('paid-from-gold-wallet')}
            value={<ShowCurrency value={paymentData?.gold_wallet_payment_irr} {...moneyProps} />}
          />
          <Cell
            size={summarySize}
            label={t('paid-from-toman-wallet')}
            value={<ShowCurrency value={paymentData?.fiat_wallet_payment_irr} {...moneyProps} />}
          />
          {/* No gateway leg on the payment-summary DTO — the backend only reports
            the two wallet legs, so this stays «نامشخص» rather than inventing a
            figure. Swap it for a ShowCurrency the day the API exposes one. */}
          <Cell size={summarySize} label={t('paid-from-gateway')} value={t('unknown')} />
          <Cell
            size={summarySize}
            label={t('total-paid')}
            value={<ShowCurrency value={paymentData?.total_payment_irr} {...moneyProps} />}
          />
        </Card>
      )}
    </Stack>
  );
};
