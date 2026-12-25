import type { CurrencyType } from '@/api/generated/api';
import type { EnhancedCurrencyMeta } from '@/domains/currencies/mapper/currencies.mappers';

import * as z from 'zod';
import { useCallback } from 'react';

import { useGetInventoryAlertsApiV1AdminOtcInventoryAlertsGet } from '@/api/generated/api';

import { formatAmountByCurrency, percent } from '@/utils/number';

import { useCurrencyMeta } from '@/domains/currencies/hooks/useCurrencyMeta';

type OriginalQueryOptions = Parameters<typeof useGetInventoryAlertsApiV1AdminOtcInventoryAlertsGet>;

const AlertSchema = z.object({
  provider_name: z.string(),
  currency_type: z.string(),
  state: z.enum(['WARN', 'ALERT', 'NEGATIVE']),
  current_balance: z.string(),
  desired_balance: z.string(),
  deviation_percent: z.string().nullable(),
  timestamp: z.string(),
});

const AlertsSchema = z.array(AlertSchema);

export type MappedInventoryAlert = {
  providerName: string;
  currencyType: string;
  state: 'WARN' | 'ALERT' | 'NEGATIVE';
  currentBalance: string;
  desiredBalance: string;
  deviationPercent: string | null;
  timestamp: string;
};

/**
 * The alert payload names its currency but carries no `currency_meta` of its
 * own, so the precision/unit has to be looked up by code — exactly what
 * `useCurrencyMeta` is the fallback for. Without it these balances render in
 * the backend's raw unit while the dashboard (which does have meta) renders the
 * same figures as toman: the same number, 10x apart, on two screens.
 */
type CurrencyMetaResolver = (code?: CurrencyType | null) => EnhancedCurrencyMeta | undefined;

const validateAlerts = (
  raw: unknown,
  resolveCurrencyMeta: CurrencyMetaResolver
): MappedInventoryAlert[] => {
  let list: unknown[] = [];
  if (Array.isArray(raw)) {
    list = raw;
  } else if (raw && typeof raw === 'object' && Array.isArray((raw as any).items)) {
    list = (raw as { items: unknown[] }).items;
  } else if (raw && typeof raw === 'object' && Array.isArray((raw as any).alerts)) {
    list = (raw as { alerts: unknown[] }).alerts;
  } else {
    return [];
  }

  const out: MappedInventoryAlert[] = [];
  list.forEach((entry) => {
    let candidate: unknown = entry;
    if (typeof entry === 'string') {
      try {
        candidate = JSON.parse(entry);
      } catch {
        console.warn('inventory-alerts: dropping non-JSON string entry');
        return;
      }
    }
    const result = AlertSchema.safeParse(candidate);
    if (!result.success) {
      console.warn('inventory-alerts: dropping malformed entry', result.error.issues);
      return;
    }
    const currencyType = result.data.currency_type;
    const currencyMeta = resolveCurrencyMeta(currencyType as CurrencyType);

    out.push({
      providerName: result.data.provider_name,
      currencyType,
      state: result.data.state,
      // Same boundary treatment as `mapInventoryDashboardRow`: rial → toman for
      // IRR, currency precision otherwise, so the view renders them as-is.
      currentBalance: formatAmountByCurrency(
        result.data.current_balance,
        currencyType,
        currencyMeta
      ),
      desiredBalance: formatAmountByCurrency(
        result.data.desired_balance,
        currencyType,
        currencyMeta
      ),
      deviationPercent:
        result.data.deviation_percent == null
          ? null
          : percent(result.data.deviation_percent, 2, true),
      timestamp: result.data.timestamp,
    });
  });
  return out;
};

export interface UseInventoryAlertsInput {
  limit?: number;
}

export const useInventoryAlerts = (
  { limit = 100 }: UseInventoryAlertsInput = {},
  options?: OriginalQueryOptions[1]
) => {
  const resolveCurrencyMeta = useCurrencyMeta();

  const select = useCallback(
    (raw: unknown) => validateAlerts(raw, resolveCurrencyMeta),
    [resolveCurrencyMeta]
  );

  return useGetInventoryAlertsApiV1AdminOtcInventoryAlertsGet(
    { limit },
    {
      query: {
        queryKey: ['inventory-alerts', { limit }],
        ...options?.query,
        select,
      },
    }
  );
};

export { AlertsSchema };
