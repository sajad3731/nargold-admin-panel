import type { FC } from 'react';

import { ChevronLeft } from 'lucide-react';

import {
  Box,
  Chip,
  Divider,
  Grid,
  IconButton,
  Paper,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';

import { useTranslate } from '@/locales';

import { EmptyContent } from '@/components/empty-content';

import { useParams } from '@/routes/hooks';
import { fThousandSeparator } from '@/utils/number';
import type { InventoryGroup, InventoryItem, InventoryQuantity } from './use-inventory-groups';
import { useInventoryGroups } from './use-inventory-groups';

// ---------------------------------------------------------------------- //

interface InventorySectionProps {
  /**
   * Drill down into قطعات خزانه, filtered to the pieces behind this row. The
   * metal comes from the group rather than the item — the item itself only
   * knows its karat and nominal weight.
   */
  onItemClick?: (item: InventoryItem, metal: InventoryGroup['metal']) => void;
}

// ── A "در دسترس"/"رزرو شده" quantity block (caption + count = weight) ──────────
// Not a <ShowCurrency>: this is one composed equation rather than an amount with
// a unit, and an empty bucket has to read «۰ عدد = ۰ گرم» — the dash ShowCurrency
// renders for an absent value would say something else entirely here.
const QuantityBlock: FC<{ label: string; quantity: InventoryQuantity }> = ({ label, quantity }) => {
  const { t } = useTranslate('common');

  return (
    <Stack sx={{ rowGap: 0.5, alignItems: 'start' }}>
      <Typography variant="caption" sx={{ color: 'text.secondary' }} noWrap>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: 'bold' }} noWrap>
        {`${fThousandSeparator(quantity.count)} ${t('unit-count')} = ${fThousandSeparator(
          quantity.weight
        )} ${t('gram')}`}
      </Typography>
    </Stack>
  );
};

// ── A single inventory row inside a metal card ────────────────────────────────
const InventoryRow: FC<{
  item: InventoryItem;
  metal: InventoryGroup['metal'];
  onClick?: () => void;
}> = ({ item, metal, onClick }) => {
  const { t } = useTranslate('common');

  const caliberLabel = metal === 'GOLD' ? `${item.caliber} ${t('caliber')}` : `${item.caliber}`;

  return (
    <Grid
      container
      onClick={onClick}
      sx={{
        alignItems: 'center',
        justifyContent: { xs: 'end', sm: 'space-between' },
        py: 2,
        // The whole row is the drill-down target; the chevron is just the affordance.
        cursor: onClick ? 'pointer' : 'default',
        '&:hover': onClick ? { bgcolor: 'action.hover' } : undefined,
      }}
    >
      {/* Title + badges */}
      <Grid size={{ xs: 6, sm: 3.5 }} spacing={1}>
        <Stack sx={{ rowGap: 1 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }} noWrap>
            {item.title}
          </Typography>
          <Stack direction="row" sx={{ columnGap: 0.5 }}>
            <Chip label={caliberLabel} size="small" sx={{ bgcolor: '#F5811F', color: '#fff' }} />
            <Chip
              variant="filled"
              label={`${fThousandSeparator(item.weight)} ${t('gram')}`}
              size="small"
            />
          </Stack>
        </Stack>
      </Grid>

      {/* Quantities */}
      <Grid size={{ xs: 6, sm: 3.5 }}>
        <QuantityBlock label={t('available')} quantity={item.available} />
      </Grid>
      <Grid size={{ xs: 6, sm: 3.5 }}>
        <QuantityBlock label={t('reserved')} quantity={item.reserved} />
      </Grid>
      <Grid size={{ xs: 0, sm: 0.5 }} sx={{ display: { xs: 'none', sm: 'inline-block' } }}>
        <IconButton size="small" onClick={onClick} aria-label={t('view-all')}>
          <ChevronLeft size={18} />
        </IconButton>
      </Grid>
    </Grid>
  );
};

// ── A metal card (طلا / نقره) ─────────────────────────────────────────────────
const MetalCard: FC<{
  group: InventoryGroup;
  onItemClick?: InventorySectionProps['onItemClick'];
}> = ({ group, onItemClick }) => {
  const { t } = useTranslate('common');

  return (
    <Stack sx={{ rowGap: 2 }}>
      <Typography variant="subtitle1" sx={{ fontWeight: 'bold', textAlign: 'left' }}>
        {t(group.titleKey)}
      </Typography>

      <Paper elevation={0} sx={(theme) => ({ px: 2, boxShadow: theme.vars.customShadows.card })}>
        {group.items.map((item, index) => (
          <Box key={item.id}>
            <InventoryRow
              item={item}
              metal={group.metal}
              onClick={onItemClick ? () => onItemClick(item, group.metal) : undefined}
            />
            {index < group.items.length - 1 && <Divider sx={{ borderStyle: 'dashed' }} />}
          </Box>
        ))}
      </Paper>
    </Stack>
  );
};

// ---------------------------------------------------------------------- //

// ── Loading placeholder, shaped like a metal card ─────────────────────────────
const MetalCardSkeleton: FC = () => (
  <Stack sx={{ rowGap: 2 }}>
    <Skeleton variant="text" width={80} height={28} />
    <Paper elevation={0} sx={(theme) => ({ px: 2, boxShadow: theme.vars.customShadows.card })}>
      {Array.from({ length: 3 }, (_, index) => (
        <Box key={index}>
          <Skeleton variant="rectangular" height={48} sx={{ my: 2, borderRadius: 1 }} />
          {index < 2 && <Divider sx={{ borderStyle: 'dashed' }} />}
        </Box>
      ))}
    </Paper>
  </Stack>
);

// ---------------------------------------------------------------------- //

export const VaultInventory: FC<InventorySectionProps> = ({ onItemClick }) => {
  const { t } = useTranslate('common');
  // The tab is scoped to the vault in the route — there is no vault filter here.
  const { id } = useParams();

  const { groups, isLoading } = useInventoryGroups(id);

  if (isLoading)
    return (
      <Grid container spacing={3}>
        {['GOLD', 'SILVER'].map((metal) => (
          <Grid key={metal} size={{ xs: 12, md: 6 }}>
            <MetalCardSkeleton />
          </Grid>
        ))}
      </Grid>
    );

  if (!groups.length)
    return (
      <Stack sx={{ py: 6 }}>
        <EmptyContent filled title={t('placeholders.no-data')} />
      </Stack>
    );

  return (
    <Grid container spacing={3}>
      {groups.map((group) => (
        <Grid key={group.metal} size={{ xs: 12, md: 6 }}>
          <MetalCard group={group} onItemClick={onItemClick} />
        </Grid>
      ))}
    </Grid>
  );
};
