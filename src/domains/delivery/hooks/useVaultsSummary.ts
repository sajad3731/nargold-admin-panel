import type { VaultsSummaryOutputDTOV1 } from '@/api/generated/api';

import { useCallback } from 'react';

import { useGetVaultsSummaryApiV1AdminDeliveryVaultsSummaryGet } from '@/api/generated/api';

import { useMetalPrecision } from '@/domains/currencies/hooks/useMetalPrecision';
import { mapVaultSummary } from '../mappers/vault-summary.mapper';

type OriginalQueryOptions = Parameters<
  typeof useGetVaultsSummaryApiV1AdminDeliveryVaultsSummaryGet
>;

/**
 * Per-metal vault inventory summary (gold / silver, each with inventory and
 * reserved grams). Each group carries its own `metal_meta`, so the figures are
 * cut to the metal's real precision; the currencies config stands in for a group
 * that arrives without meta — see `useMetalPrecision`.
 */
export const useVaultsSummary = (
  params?: OriginalQueryOptions[0],
  options?: OriginalQueryOptions[1]
) => {
  const metalPrecision = useMetalPrecision();

  // Memoised for a stable identity — see the note in `useDeliveryOrder`.
  const select = useCallback(
    (data: VaultsSummaryOutputDTOV1) => mapVaultSummary(data, metalPrecision),
    [metalPrecision]
  );

  return useGetVaultsSummaryApiV1AdminDeliveryVaultsSummaryGet(params, {
    query: {
      queryKey: ['vaults-summary', params],
      ...options?.query,
      select,
    },
  });
};
