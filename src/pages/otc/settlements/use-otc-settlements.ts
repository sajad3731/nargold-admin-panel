import type { OTCTradeOutputDTOV1 } from '@/api/generated/api';
import {
  type MappedOtcTradeDetail,
  mapOtcTradeDetail,
} from '@/domains/otc/mappers/otc-trade-detail.mapper';
import type { MappedSearchOtcTradesInput } from '@/domains/otc/mappers/search-otc-trades.mapper';

import { zodResolver } from '@hookform/resolvers/zod';
import { useQueries } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { getGetOtcTradeApiV1AdminOtcTradesOtcTradeUuidGetQueryOptions } from '@/api/generated/api';
import { addDecimalStrings } from '@/utils/number';

import { useSearchOtcTrades } from '@/domains/otc/hooks/useSearchOtcTrades';
import { useTranslate } from '@/locales';

import { useTable } from '@/components/table';

import { useDebounce } from 'minimal-shared/hooks';
import { useTableSearchParams } from '@/hooks/use-table-search-params';

import { defaultValues, getFormSchema, type FormValues } from './schema';

// ----------------------------------------------------------------------

export interface CurrencyAmount {
  currency: string;
  /** Decimal string, never a number — see `sumByCurrency`. */
  amount: string;
}

export interface SettlementsKpi {
  tradesOnPage: number;
  mismatchCount: number;
  positiveMismatch: CurrencyAmount[];
  negativeMismatch: CurrencyAmount[];
  netProfit: CurrencyAmount[];
}

/** Absolute value of a decimal string — the sign is a leading character, not arithmetic. */
const absAmount = (amount: string): string => (amount.startsWith('-') ? amount.slice(1) : amount);

/**
 * Totals the page's settlement amounts per currency, on the string form.
 *
 * These are display-ready amounts with up to 18 decimals; `Number` corrupts each
 * one on the way in and the error then compounds across every row added
 * (0.1 + 0.2 => 0.30000000000000004), so a KPI reading a page of trades would
 * grow a junk tail on a figure that is there to be read as profit.
 */
const sumByCurrency = (entries: CurrencyAmount[]): CurrencyAmount[] => {
  const map = new Map<string, string>();
  entries.forEach(({ currency, amount }) => {
    // A malformed amount leaves the running total as it was rather than zeroing it.
    const running = map.get(currency) ?? '0';
    map.set(currency, addDecimalStrings(running, amount) ?? running);
  });
  return Array.from(map.entries()).map(([currency, amount]) => ({ currency, amount }));
};

// ----------------------------------------------------------------------

/**
 * Owns all data orchestration for the OTC settlements page: the filter form,
 * the trade search, the lazily-loaded per-row settlement details, the
 * "only mismatches" filter, and the page-level KPI snapshot. The page
 * component keeps only table-direct rendering.
 */
export const useOtcSettlements = () => {
  const { t } = useTranslate('common');
  const table = useTable({ defaultRowsPerPage: 25 });

  const [onlyMismatches, setOnlyMismatches] = useState(false);
  const [settlementsLoadEnabled, setSettlementsLoadEnabled] = useState(false);

  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t) as any),
    defaultValues,
    mode: 'onBlur',
  });

  const status = useWatch({ control: methods.control, name: 'status' });
  const userUuid = useWatch({ control: methods.control, name: 'id' });

  const debouncedUserUuid = useDebounce(userUuid || '', 500);

  // ── Params ───────────────────────────────────────────────────────────────
  const params = useTableSearchParams<MappedSearchOtcTradesInput, FormValues>({
    control: methods.control,
    filterFields: [
      'status',
      'side',
      'strategy',
      'isParent',
      'baseCurrency',
      'quoteCurrency',
      'from',
      'to',
    ],
    table,
  });

  const { data, isFetching } = useSearchOtcTrades({
    ...params,
    ...(debouncedUserUuid && { id: debouncedUserUuid }),
  });
  const rows = useMemo(() => data?.rows ?? [], [data]);

  // Reset lazy-loaded settlements whenever the visible page changes.
  const pageSignature = rows.map((row) => row.otc_trade_uuid).join(',');
  useEffect(() => {
    setSettlementsLoadEnabled(false);
  }, [pageSignature]);

  const detailQueries = useQueries({
    queries: rows.map((row) =>
      getGetOtcTradeApiV1AdminOtcTradesOtcTradeUuidGetQueryOptions<MappedOtcTradeDetail>(
        row.otc_trade_uuid,
        {
          query: {
            // Same key as useOtcTradeDetail so opening a row's trade modal reuses
            // the detail already fetched here instead of refetching.
            queryKey: ['otc-trades', 'trade', row.otc_trade_uuid],
            enabled: settlementsLoadEnabled,
            staleTime: 5 * 60_000,
            select: (detail: OTCTradeOutputDTOV1) => mapOtcTradeDetail(detail),
          },
        }
      )
    ),
  });

  const detailByUuid = new Map<string, (typeof detailQueries)[number]>();
  rows.forEach((row, index) => detailByUuid.set(row.otc_trade_uuid, detailQueries[index]));

  const settlementsLoading = settlementsLoadEnabled && detailQueries.some((q) => q.isLoading);
  const settlementsLoaded = settlementsLoadEnabled && rows.length > 0 && !settlementsLoading;
  const applyMismatchFilter = onlyMismatches && settlementsLoaded;

  const visibleRows = rows.filter((row) => {
    if (status && status !== row.status_type) return false;
    if (applyMismatchFilter) {
      const detail = detailByUuid.get(row.otc_trade_uuid)?.data;
      if (!detail || !detail.has_settlement || detail.mismatch_signed_number === 0) return false;
    }
    return true;
  });

  // Recompute the page KPI only when settlements (re)load or the mismatch filter
  // flips — not on every render — so it reflects the loaded page snapshot.
  const kpi = useMemo<SettlementsKpi | null>(() => {
    if (!settlementsLoaded) return null;
    const details = visibleRows
      .map((row) => detailByUuid.get(row.otc_trade_uuid)?.data)
      .filter((detail): detail is MappedOtcTradeDetail => !!detail);

    return {
      tradesOnPage: details.length,
      mismatchCount: details.filter((d) => d.has_settlement && d.mismatch_signed_number !== 0)
        .length,
      // The sign test stays numeric — comparing against zero is exact — while the
      // value that gets summed is always the string.
      positiveMismatch: sumByCurrency(
        details
          .filter((d) => d.has_settlement && d.mismatch_signed_number > 0)
          .map((d) => ({ currency: d.mismatch_currency, amount: d.mismatch_signed_amount }))
      ),
      negativeMismatch: sumByCurrency(
        details
          .filter((d) => d.has_settlement && d.mismatch_signed_number < 0)
          .map((d) => ({
            currency: d.mismatch_currency,
            amount: absAmount(d.mismatch_signed_amount),
          }))
      ),
      netProfit: sumByCurrency(
        details
          .filter((d) => d.has_settlement)
          .map((d) => ({
            currency: d.quote_currency,
            amount: d.settlement?.net_profit_amount || '0',
          }))
      ),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settlementsLoaded, pageSignature, applyMismatchFilter]);

  return {
    methods,
    table,
    isFetching,
    rows,
    visibleRows,
    detailByUuid,
    total: data?.total ?? 0,
    settlementsLoadEnabled,
    settlementsLoading,
    settlementsLoaded,
    loadSettlements: () => setSettlementsLoadEnabled(true),
    onlyMismatches,
    setOnlyMismatches,
    kpi,
  };
};
