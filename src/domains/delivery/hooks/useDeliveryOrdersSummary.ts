import { useGetDeliveryOrdersSummaryApiV1AdminDeliveryOrdersSummaryGet } from '@/api/generated/api';

type OriginalQueryOptions = Parameters<
  typeof useGetDeliveryOrdersSummaryApiV1AdminDeliveryOrdersSummaryGet
>;

/**
 * Summary counters (total / pending-review / canceled / delivered) shown above
 * the delivery-orders list, optionally scoped to one vault. The payload is plain
 * counts, so there is nothing to map. The identity `select` is deliberate:
 * without it the generated hook cannot infer `TData` and widens `data` to
 * `unknown`.
 *
 * The vault is part of the key — a scoped count and the site-wide count are
 * different figures and must not share a cache entry.
 */
export const useDeliveryOrdersSummary = (id?: string | null, options?: OriginalQueryOptions[1]) =>
  useGetDeliveryOrdersSummaryApiV1AdminDeliveryOrdersSummaryGet(
    { vault_uuid: id || undefined },
    {
      query: {
        queryKey: ['delivery-orders-summary', id ?? null],
        ...options?.query,
        select: (data) => data,
      },
    }
  );
