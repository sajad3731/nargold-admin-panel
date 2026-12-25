import { useGetCurrenciesApiV1AdminConfigsCurrenciesGet } from '@/api/generated/api';
import { mapCurrencies } from '@/domains/currencies/mapper/currencies.mappers';

type OriginalQueryOptions = Parameters<typeof useGetCurrenciesApiV1AdminConfigsCurrenciesGet>;

export const useCurrencies = (options?: OriginalQueryOptions[0]) =>
  useGetCurrenciesApiV1AdminConfigsCurrenciesGet({
    query: {
      ...options?.query,
      select: (data) => mapCurrencies(data),
    },
  });
