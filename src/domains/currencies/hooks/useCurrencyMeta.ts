import type { CurrencyType } from '@/api/generated/api';
import type { EnhancedCurrencyMeta } from '@/domains/currencies/mapper/currencies.mappers';

import { useCallback } from 'react';

import { useCurrencies } from './useCurrencies';

/**
 * The currency config entry behind a code, for amounts whose DTO names the
 * currency but carries no meta of its own (delivery-order payments, for one).
 * Hand the result to `formatAmountByCurrency`, next to the currency code, so the
 * amount is cut to the precision the backend defined for that currency rather
 * than to a guess.
 *
 * A FALLBACK, same as `useMetalPrecision`: a meta travelling with the value
 * always wins.
 */
export const useCurrencyMeta = () => {
  const { data } = useCurrencies();
  const metaByCode = data?.metaByCode;

  return useCallback(
    (code?: CurrencyType | null): EnhancedCurrencyMeta | undefined =>
      code ? metaByCode?.[code] : undefined,
    [metaByCode]
  );
};
