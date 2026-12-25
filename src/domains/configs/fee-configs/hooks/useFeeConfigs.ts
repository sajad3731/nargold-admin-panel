import { useGetOtcFeeConfigApiV1AdminOtcFeeConfigsOtcFeeConfigUuidGet } from '@/api/generated/api';

import { mapSearchFeeConfigs } from '@/domains/configs/fee-configs/mappers/search-fee-configs.mapper';

export type OriginalQueryOptions = Parameters<
  typeof useGetOtcFeeConfigApiV1AdminOtcFeeConfigsOtcFeeConfigUuidGet
>;

export const useFeeConfigs = (
  id?: OriginalQueryOptions[0] | null,
  options?: OriginalQueryOptions[1]
) =>
  useGetOtcFeeConfigApiV1AdminOtcFeeConfigsOtcFeeConfigUuidGet(id || '', {
    query: {
      queryKey: ['fee-configs', 'fee-config', id],
      ...options?.query,
      select: (data) => mapSearchFeeConfigs(data),
      enabled: Boolean(id),
    },
  });
