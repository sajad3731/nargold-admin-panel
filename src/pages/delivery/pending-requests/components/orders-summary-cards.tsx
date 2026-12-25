import type { FC } from 'react';

import { Coins } from 'lucide-react';

import { Grid, useTheme } from '@mui/material';

import { useTranslate } from '@/locales';

import { SummaryCard } from '@/components/summary-card';
import { fThousandSeparator } from '@/utils/number';

import { useDeliveryOrdersSummary } from '@/domains/delivery/hooks/useDeliveryOrdersSummary';

// ─────────────────────────────────────────────────────────────────────────────
// The four counters above the pending-requests list. Owns its own request so
// the caller can hide the whole block behind the orders-summary permission and
// the call goes away with it.
// ─────────────────────────────────────────────────────────────────────────────

export const OrdersSummaryCards: FC = () => {
  const { t } = useTranslate('common');
  const theme = useTheme();

  const { data: ordersSummary, isLoading } = useDeliveryOrdersSummary();

  const summaryCards = [
    {
      label: t('delivery-status-types.SUBMITTED'),
      icon: <Coins color={theme.palette.warning.main} strokeWidth={1.5} />,
      total: ordersSummary?.pending_review,
    },
    {
      label: t('delivery-status-types.CANCELED'),
      icon: <Coins color={theme.palette.error.main} strokeWidth={1.5} />,
      total: ordersSummary?.canceled,
    },
    {
      label: t('delivery-status-types.DELIVERED'),
      icon: <Coins color={theme.palette.success.main} strokeWidth={1.5} />,
      total: ordersSummary?.delivered,
    },
    {
      label: t('total-requests'),
      icon: <Coins color={theme.palette.action.disabled} strokeWidth={1.5} />,
      total: ordersSummary?.total_requests,
    },
  ];

  return (
    <Grid container spacing={2}>
      {summaryCards.map(({ label, icon, total }, index) => (
        <Grid size={{ xs: 6, sm: 6, md: 3 }} key={`delivery-pending-request-${index}`}>
          <SummaryCard
            isLoading={isLoading}
            icon={icon}
            label={label}
            value={fThousandSeparator(total)}
            unit={t('unit-count')}
            slotProps={{
              paper: {
                sx: {
                  height: 118,
                },
              },
              root: {
                sx: {
                  justifyContent: 'start',
                  p: { xs: 1, sm: 2 },
                },
              },
              text: {
                sx: {
                  rowGap: 1,
                },
              },
            }}
          />
        </Grid>
      ))}
    </Grid>
  );
};
