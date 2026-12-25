import type {
  CurrencyType,
  InventoryPnlRowOutputDTOV1,
  InventoryPnlReportOutputDTOV1,
  GetInventoryPnlReportApiV1AdminOtcInventoryPnlReportGetParams,
} from '@/api/generated/api';
import type { EnhancedCurrencyMeta } from '@/domains/currencies/mapper/currencies.mappers';

import { formatAmountByCurrency, rialToToman } from '@/utils/number';

/**
 * Resolves a currency's meta from its code — `useCurrencyMeta` from the
 * currencies domain. The mapper takes it as an argument rather than calling the
 * hook, so it stays pure (same arrangement as `MetalPrecisionResolver`).
 */
export type CurrencyMetaResolver = (code?: CurrencyType | null) => EnhancedCurrencyMeta | undefined;

export interface MappedInventoryPnlInput {
  from: string;
  to: string;
}

export const mapInventoryPnlInput = (
  input: MappedInventoryPnlInput
): GetInventoryPnlReportApiV1AdminOtcInventoryPnlReportGetParams => ({
  period_from: input.from,
  period_to: input.to,
});

export interface MappedInventoryPnlRow {
  providerName: string;
  currencyType: string;
  tradeFillVolume: string;
  tradeFillVolumeSigned: string;
  bookedAvgUnitPrice: string | null;
  rebalanceVolume: string;
  rebalanceVolumeSigned: string;
  realizedAvgUnitPrice: string | null;
  variancePerUnit: string | null;
  totalVariance: string | null;
}

export const mapInventoryPnlRow = (
  row: InventoryPnlRowOutputDTOV1,
  resolveCurrencyMeta?: CurrencyMetaResolver
): MappedInventoryPnlRow => {
  // Volumes are in the row's own currency. The row carries no `currency_meta` of
  // its own, so the precision is looked up by code from the currencies config —
  // the same fallback the alerts and delivery views use. Without a precision they
  // are only trimmed of padding zeros; an IRR row drops to whole toman, like every
  // other rial figure.
  const meta = resolveCurrencyMeta?.(row.currency_type as CurrencyType);
  const volume = (value: string) => formatAmountByCurrency(value, row.currency_type, meta);

  return {
    providerName: row.provider_name,
    currencyType: row.currency_type,
    tradeFillVolume: volume(row.trade_fill_volume),
    tradeFillVolumeSigned: volume(row.trade_fill_volume_signed),
    // Unit prices and variances are always rial, so they are converted to toman
    // at the mapper boundary — matching the movements list.
    bookedAvgUnitPrice: rialToToman(row.booked_avg_unit_price),
    rebalanceVolume: volume(row.rebalance_volume),
    rebalanceVolumeSigned: volume(row.rebalance_volume_signed),
    realizedAvgUnitPrice: rialToToman(row.realized_avg_unit_price),
    variancePerUnit: rialToToman(row.variance_per_unit),
    totalVariance: rialToToman(row.total_variance),
  };
};

export interface MappedInventoryPnl {
  periodFrom: string;
  periodTo: string;
  rows: MappedInventoryPnlRow[];
}

export const mapInventoryPnl = (
  data: InventoryPnlReportOutputDTOV1,
  resolveCurrencyMeta?: CurrencyMetaResolver
): MappedInventoryPnl => ({
  periodFrom: data.period_from,
  periodTo: data.period_to,
  rows: data.rows.map((row) => mapInventoryPnlRow(row, resolveCurrencyMeta)),
});
