import type { SearchVaultOperationsOutputDTOV1 } from '@/api/generated/api';
import type { MappedSearchVaultOperationsInput } from '@/domains/delivery/mappers/search-vault-operations.mapper';

import { useCallback } from 'react';

import { useSearchVaultOperationsApiV1AdminDeliveryVaultsVaultUuidOperationsGet } from '@/api/generated/api';

import { useMetalPrecision } from '@/domains/currencies/hooks/useMetalPrecision';
import {
  mapSearchVaultOperation,
  mapSearchVaultOperationsInput,
} from '@/domains/delivery/mappers/search-vault-operations.mapper';

type OriginalQueryOptions = Parameters<
  typeof useSearchVaultOperationsApiV1AdminDeliveryVaultsVaultUuidOperationsGet
>;

/**
 * Search wrapper for a single vault's piece-movement operations. Accepts a
 * nullable vault uuid, gates the request on it, maps the camelCase filter input
 * to the generated params, and each row to `MappedSearchVaultOperation`.
 *
 * Each row carries its own `metal_meta`, so the moved piece's weight is cut to
 * the metal's real precision; the currencies config stands in for a row that
 * arrives without meta — see `useMetalPrecision`.
 */
export const useSearchVaultOperations = (
  vaultUuid?: string | null,
  params?: MappedSearchVaultOperationsInput,
  options?: OriginalQueryOptions[2]
) => {
  // Fallback only — the row's own `metal_meta` wins wherever it is present.
  const metalPrecision = useMetalPrecision();

  // Memoised for a stable identity — see the note in `useSearchVaults`.
  const select = useCallback(
    ({ items, ...data }: SearchVaultOperationsOutputDTOV1) => ({
      ...data,
      rows: items?.map((item) => mapSearchVaultOperation(item, metalPrecision)) ?? [],
    }),
    [metalPrecision]
  );

  return useSearchVaultOperationsApiV1AdminDeliveryVaultsVaultUuidOperationsGet(
    vaultUuid ?? '',
    params ? mapSearchVaultOperationsInput(params) : undefined,
    {
      query: {
        enabled: !!vaultUuid,
        queryKey: ['vaults', 'operations', vaultUuid, params],
        ...options?.query,
        select,
      },
    }
  );
};
