import { useGetPayoutLimitConfigApiV1AdminMarketingPayoutLimitConfigGet } from '@/api/generated/api';

import { mapPayoutLimitConfig } from '../mappers/payout-limit-config.mapper';

type OriginalQueryOptions = Parameters<
  typeof useGetPayoutLimitConfigApiV1AdminMarketingPayoutLimitConfigGet
>;

export const usePayoutLimitConfig = (options?: OriginalQueryOptions[0]) =>
  useGetPayoutLimitConfigApiV1AdminMarketingPayoutLimitConfigGet({
    query: {
      queryKey: ['payout-limit-config'],
      ...options?.query,
      select: mapPayoutLimitConfig,
    },
  });
