import type { MetalType } from '@/api/generated/api';

import { useCallback } from 'react';

import { useGetDeliveryOrderPaymentSummaryApiV1AdminDeliveryOrdersOrderUuidPaymentSummaryGet } from '@/api/generated/api';

import { useMetalPrecision } from '@/domains/currencies/hooks/useMetalPrecision';
import {
  mapOrderPaymentSummary,
  type OrderPaymentSummaryDTO,
} from '../mappers/order-payment-summary.mapper';

type OriginalQueryOptions = Parameters<
  typeof useGetDeliveryOrderPaymentSummaryApiV1AdminDeliveryOrdersOrderUuidPaymentSummaryGet
>;

/**
 * Payment breakdown of one delivery order. The order uuid is part of the key —
 * without it every order would share one cache entry and, with the app's
 * 5-minute `staleTime`, the second order opened would show the first one's
 * figures.
 *
 * Keyed under `delivery-orders` so `invalidateAfterDeliveryOrderMutation`
 * refreshes it, the same as the assignable-pieces search: the breakdown belongs
 * to the order and has to follow it through the flow.
 *
 * `metalType` is the order's own: the summary DTO names no metal, but its
 * `fee_grams` is a weight in the metal being delivered, so the caller (which
 * holds the order) supplies it and the precision is resolved from there.
 */
export const useOrderPaymentSummary = (
  id: OriginalQueryOptions[0],
  metalType?: MetalType | null,
  options?: OriginalQueryOptions[1]
) => {
  const metalPrecision = useMetalPrecision();

  // Memoised for a stable identity — see the note in `useDeliveryOrder`.
  const select = useCallback(
    (data: OrderPaymentSummaryDTO) =>
      mapOrderPaymentSummary(data, metalType ? metalPrecision(metalType) : undefined),
    [metalPrecision, metalType]
  );

  return useGetDeliveryOrderPaymentSummaryApiV1AdminDeliveryOrdersOrderUuidPaymentSummaryGet(id, {
    query: {
      queryKey: ['delivery-orders', 'payment-summary', id],
      ...options?.query,
      select,
    },
  });
};
