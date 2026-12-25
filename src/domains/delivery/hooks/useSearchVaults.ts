import type { SearchVaultsOutputDTOV1 } from '@/api/generated/api';
import type { MappedSearchVaultsInput } from '@/domains/delivery/mappers/search-vaults.mapper';

import { useCallback } from 'react';

import { useSearchVaultsApiV1AdminDeliveryVaultsGet } from '@/api/generated/api';

import { useMetalPrecision } from '@/domains/currencies/hooks/useMetalPrecision';
import {
  mapSearchVault,
  mapSearchVaultsInput,
} from '@/domains/delivery/mappers/search-vaults.mapper';

type OriginalQueryOptions = Parameters<typeof useSearchVaultsApiV1AdminDeliveryVaultsGet>;

/**
 * Search wrapper for the vaults list. Maps the camelCase filter input to the
 * generated params and each row to `MappedSearchVault`.
 *
 * The row's four gram totals are metal-level aggregates and the DTO carries no
 * `metal_meta`, so their precision comes from the currencies config — see
 * `useMetalPrecision`. Swap that for the response's own meta the moment the
 * endpoint exposes it.
 */
export const useSearchVaults = (
  params?: MappedSearchVaultsInput,
  options?: OriginalQueryOptions[1]
) => {
  const metalPrecision = useMetalPrecision();

  // Memoised so its identity is stable: react-query only reuses the previous
  // select result while the function reference holds, and callers compare `rows`
  // by identity. `metalPrecision` is itself stable per currencies payload.
  const select = useCallback(
    ({ items, ...data }: SearchVaultsOutputDTOV1) => ({
      ...data,
      rows: items?.map((item) => mapSearchVault(item, metalPrecision)) ?? [],
    }),
    [metalPrecision]
  );

  return useSearchVaultsApiV1AdminDeliveryVaultsGet(
    params ? mapSearchVaultsInput(params) : undefined,
    {
      query: {
        queryKey: ['vaults', params],
        ...options?.query,
        select,
      },
    }
  );
};
