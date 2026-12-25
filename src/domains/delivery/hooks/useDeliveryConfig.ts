import { useGetDeliveryConfigApiV1AdminDeliveryConfigGet } from '@/api/generated/api';

import { mapDeliveryConfig } from '../mappers/delivery-config.mapper';

type OriginalQueryOptions = Parameters<typeof useGetDeliveryConfigApiV1AdminDeliveryConfigGet>;

/**
 * The single delivery config record (pickup / ship switches, minimum KYC level,
 * shipping fee, and the per-order caps). There is no id or filter — one record
 * per environment.
 */
export const useDeliveryConfig = (options?: OriginalQueryOptions[0]) =>
  useGetDeliveryConfigApiV1AdminDeliveryConfigGet({
    query: {
      queryKey: ['delivery-config'],
      ...options?.query,
      // Passed by reference — see the note in `useDeliveryOrder`.
      select: mapDeliveryConfig,
    },
  });
