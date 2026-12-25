import type { SearchVaultTransfersOutputDTOV1 } from '@/api/generated/api';
import type { MappedSearchVaultTransfersInput } from '@/domains/delivery/mappers/search-vault-transfers.mapper';

import { useCallback } from 'react';

import { useSearchVaultTransfersApiV1AdminDeliveryTransfersGet } from '@/api/generated/api';

import { useMetalPrecision } from '@/domains/currencies/hooks/useMetalPrecision';
import {
  mapSearchVaultTransfer,
  mapSearchVaultTransfersInput,
} from '@/domains/delivery/mappers/search-vault-transfers.mapper';

type OriginalQueryOptions = Parameters<
  typeof useSearchVaultTransfersApiV1AdminDeliveryTransfersGet
>;

/**
 * Search wrapper for the inter-vault transfers list. Maps the camelCase filter
 * input to the generated params and each row to `MappedSearchVaultTransfer`.
 *
 * The row's total weight has no `metal_meta` on the DTO, so its precision comes
 * from the currencies config by the row's own metal — see `useMetalPrecision`.
 */
export const useSearchVaultTransfers = (
  params?: MappedSearchVaultTransfersInput,
  options?: OriginalQueryOptions[1]
) => {
  const metalPrecision = useMetalPrecision();

  // Memoised for a stable identity — see the note in `useSearchVaults`.
  const select = useCallback(
    ({ items, ...data }: SearchVaultTransfersOutputDTOV1) => ({
      ...data,
      rows: items?.map((item) => mapSearchVaultTransfer(item, metalPrecision)) ?? [],
    }),
    [metalPrecision]
  );

  return useSearchVaultTransfersApiV1AdminDeliveryTransfersGet(
    params ? mapSearchVaultTransfersInput(params) : undefined,
    {
      query: {
        queryKey: ['vault-transfers', params],
        ...options?.query,
        select,
      },
    }
  );
};
