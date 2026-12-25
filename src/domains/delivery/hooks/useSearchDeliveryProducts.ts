import type { SearchProductsOutputDTOV1 } from '@/api/generated/api';
import type { MappedSearchDeliveryProductsInput } from '@/domains/delivery/mappers/search-delivery-products.mapper';

import { useCallback } from 'react';

import { useSearchProductsApiV1AdminDeliveryProductsGet } from '@/api/generated/api';

import { useMetalPrecision } from '@/domains/currencies/hooks/useMetalPrecision';
import {
  mapSearchDeliveryProduct,
  mapSearchDeliveryProductsInput,
} from '@/domains/delivery/mappers/search-delivery-products.mapper';

type OriginalQueryOptions = Parameters<typeof useSearchProductsApiV1AdminDeliveryProductsGet>;

/**
 * Search the physical-product catalog (bars/coins with nominal weight + karat).
 * Maps the camelCase filter input to the generated params and each row to
 * `MappedSearchDeliveryProduct`.
 *
 * Each row's category carries its own `metal_meta`, so the gram figures are cut
 * to the metal's real precision; the currencies config stands in for a category
 * that arrives without meta — see `useMetalPrecision`.
 */
export const useSearchDeliveryProducts = (
  params?: MappedSearchDeliveryProductsInput,
  options?: OriginalQueryOptions[1]
) => {
  const metalPrecision = useMetalPrecision();

  // Memoised for a stable identity — see the note in `useSearchVaults`.
  const select = useCallback(
    ({ items, ...data }: SearchProductsOutputDTOV1) => ({
      ...data,
      rows: items?.map((item) => mapSearchDeliveryProduct(item, metalPrecision)) ?? [],
    }),
    [metalPrecision]
  );

  return useSearchProductsApiV1AdminDeliveryProductsGet(
    params ? mapSearchDeliveryProductsInput(params) : undefined,
    {
      query: {
        queryKey: ['delivery-products', params],
        ...options?.query,
        select,
      },
    }
  );
};
