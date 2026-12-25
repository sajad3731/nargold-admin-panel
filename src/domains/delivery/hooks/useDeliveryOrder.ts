import type {
  DeliveryOrderDetailOutputDTOV1,
  GetDeliveryOrderApiV1AdminDeliveryOrdersOrderUuidGetQueryError,
} from '@/api/generated/api';
import type { UseQueryOptions } from '@tanstack/react-query';

import { useCallback } from 'react';

import { useGetDeliveryOrderApiV1AdminDeliveryOrdersOrderUuidGet } from '@/api/generated/api';

import { useCurrencyMeta } from '@/domains/currencies/hooks/useCurrencyMeta';
import { useMetalPrecision } from '@/domains/currencies/hooks/useMetalPrecision';
import {
  mapDeliveryOrderDetail,
  type MappedDeliveryOrderDetail,
} from '@/domains/delivery/mappers/delivery-order-detail.mapper';

type DetailQueryOptions = Partial<
  UseQueryOptions<
    DeliveryOrderDetailOutputDTOV1,
    GetDeliveryOrderApiV1AdminDeliveryOrdersOrderUuidGetQueryError,
    MappedDeliveryOrderDetail
  >
>;

/**
 * Thin wrapper around the generated get-order hook. Accepts a nullable uuid,
 * gates the request on it, and maps the response to `MappedDeliveryOrderDetail`.
 *
 * The order carries its own `metal_meta`, so the gram figures are cut to the
 * metal's real precision; the payments carry no currency meta at all. Both
 * resolvers are handed to the mapper as the fallback — grams by the order's
 * (metal, karat), money by each payment's own currency.
 */
export const useDeliveryOrder = (
  orderUuid?: string | null,
  options?: { query?: DetailQueryOptions }
) => {
  const metalPrecision = useMetalPrecision();
  const currencyMeta = useCurrencyMeta();

  // Memoised rather than inlined: react-query only reuses the previous select
  // result while the function identity holds, so an inline arrow would hand back
  // a new object on every render. Both resolvers are stable per currencies payload.
  const select = useCallback(
    (data: DeliveryOrderDetailOutputDTOV1) =>
      mapDeliveryOrderDetail(data, { metalPrecision, currencyMeta }),
    [metalPrecision, currencyMeta]
  );

  return useGetDeliveryOrderApiV1AdminDeliveryOrdersOrderUuidGet<MappedDeliveryOrderDetail>(
    orderUuid ?? '',
    {
      query: {
        enabled: !!orderUuid,
        queryKey: ['delivery-orders', 'order', orderUuid],
        ...options?.query,
        select,
      },
    }
  );
};
