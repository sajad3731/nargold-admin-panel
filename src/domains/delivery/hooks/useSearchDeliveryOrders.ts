import type { SearchDeliveryOrdersOutputDTOV1 } from '@/api/generated/api';
import type { MappedSearchDeliveryOrdersInput } from '@/domains/delivery/mappers/search-delivery-orders.mapper';

import { useCallback } from 'react';

import { useSearchDeliveryOrdersApiV1AdminDeliveryOrdersGet } from '@/api/generated/api';

import { useMetalPrecision } from '@/domains/currencies/hooks/useMetalPrecision';
import {
  mapSearchDeliveryOrder,
  mapSearchDeliveryOrdersInput,
} from '@/domains/delivery/mappers/search-delivery-orders.mapper';

type OriginalQueryOptions = Parameters<typeof useSearchDeliveryOrdersApiV1AdminDeliveryOrdersGet>;

/**
 * Search wrapper for the delivery-orders list. Maps the camelCase filter input
 * to the generated params and each row to `MappedSearchDeliveryOrder`.
 *
 * Each row carries its own `metal_meta`, so the total weight is cut to the
 * metal's real precision; the currencies config stands in by the row's own
 * (metal, karat) for a row that arrives without meta — see `useMetalPrecision`.
 */
export const useSearchDeliveryOrders = (
  params?: MappedSearchDeliveryOrdersInput,
  options?: OriginalQueryOptions[1]
) => {
  const metalPrecision = useMetalPrecision();

  // Memoised for a stable identity — see the note in `useSearchVaults`.
  const select = useCallback(
    ({ items, ...data }: SearchDeliveryOrdersOutputDTOV1) => ({
      ...data,
      rows: items?.map((item) => mapSearchDeliveryOrder(item, metalPrecision)) ?? [],
    }),
    [metalPrecision]
  );

  return useSearchDeliveryOrdersApiV1AdminDeliveryOrdersGet(
    params ? mapSearchDeliveryOrdersInput(params) : undefined,
    {
      query: {
        queryKey: ['delivery-orders', params],
        ...options?.query,
        select,
      },
    }
  );
};
