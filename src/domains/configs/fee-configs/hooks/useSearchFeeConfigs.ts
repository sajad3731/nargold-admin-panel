import { useSearchOtcFeeConfigsApiV1AdminOtcFeeConfigsGet } from '@/api/generated/api';

import {
  mapSearchFeeConfigs,
  mapSearchFeeConfigsInput,
  type MappedSearchFeeConfigsInput,
} from '@/domains/configs/fee-configs/mappers/search-fee-configs.mapper';

type OriginalQueryOptions = Parameters<typeof useSearchOtcFeeConfigsApiV1AdminOtcFeeConfigsGet>;

export const useSearchFeeConfigs = (
  params?: MappedSearchFeeConfigsInput,
  options?: OriginalQueryOptions[1]
) =>
  useSearchOtcFeeConfigsApiV1AdminOtcFeeConfigsGet(
    params ? mapSearchFeeConfigsInput(params) : undefined,
    {
      query: {
        queryKey: ['fee-configs', params],
        ...options?.query,
        select: ({ items, ...data }) => ({
          ...data,
          rows: items?.map(mapSearchFeeConfigs) ?? [],
        }),
      },
    }
  );
