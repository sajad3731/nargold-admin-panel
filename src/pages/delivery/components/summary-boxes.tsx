import { Coins, Gem } from 'lucide-react';
import { type FC } from 'react';

import { Grid } from '@mui/material';

import { useTranslate } from '@/locales';

import { SummaryCard } from '@/components/summary-card';

import { useVaultsSummary } from '@/domains/delivery/hooks/useVaultsSummary';
import { fThousandSeparator } from '@/utils/number';

interface SummaryBoxesProps {
  /** Scope the figures to one vault. Omit for the site-wide totals. */
  vaultId?: string | null;
}

export const SummaryBoxes: FC<SummaryBoxesProps> = ({ vaultId }) => {
  // ── Hooks ────────────────────────────────────────────────────────────────
  const { t } = useTranslate('common');

  // ── Data ─────────────────────────────────────────────────────────────────
  const { data: vaultsSummary, isLoading: vaultsSummaryLoading } = useVaultsSummary(
    vaultId
      ? {
          vault_uuid: vaultId,
        }
      : undefined
  );

  // ── Summary cards ──────────────────────────────────────────────────────────
  // One card per (metal, karat) bucket the summary endpoint reports. 925 gets its
  // own card rather than being folded into the 999 figure: they are different
  // purities, and adding their grams together would state a weight that does not
  // exist at either عیار.

  const goldColor = '#E8B923';
  const silverColor = '#9AA4B2';
  const summaryCards = [
    {
      labelKey: 'total-18K-gold-inventory',
      icon: <Gem color={goldColor} strokeWidth={1.5} />,
      total: vaultsSummary?.gold18.total,
      reserved: vaultsSummary?.gold18.reserved,
    },
    {
      labelKey: 'total-24K-gold-inventory',
      icon: <Gem color={goldColor} strokeWidth={1.5} />,
      total: vaultsSummary?.gold24.total,
      reserved: vaultsSummary?.gold24.reserved,
    },
    {
      labelKey: 'total-999-silver-inventory',
      icon: <Coins color={silverColor} strokeWidth={1.5} />,
      total: vaultsSummary?.silver999.total,
      reserved: vaultsSummary?.silver999.reserved,
    },
    {
      labelKey: 'total-925-silver-inventory',
      icon: <Coins color={silverColor} strokeWidth={1.5} />,
      total: vaultsSummary?.silver925.total,
      reserved: vaultsSummary?.silver925.reserved,
    },
  ];

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <Grid container spacing={2}>
      {summaryCards.map(({ labelKey, icon, total, reserved }) => (
        <Grid size={{ xs: 6, sm: 6, md: 3 }} key={labelKey}>
          <SummaryCard
            isLoading={vaultsSummaryLoading}
            icon={icon}
            label={t(labelKey)}
            value={total ? fThousandSeparator(total) : '--'}
            unit={t('gram')}
            caption={`${reserved ? fThousandSeparator(reserved) : '--'} ${t('reserved-gold')}`}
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
