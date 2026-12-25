import { useSearchManualTransfersApiV1AdminMarketingManualTransfersGet } from '@/api/generated/api';

import {
  mapManualTransfer,
  mapSearchManualTransfersInput,
  type MappedSearchManualTransfersInput,
} from '../mappers/search-manual-transfers.mapper';

type OriginalQueryOptions = Parameters<
  typeof useSearchManualTransfersApiV1AdminMarketingManualTransfersGet
>;

export const useSearchManualTransfers = (
  params?: MappedSearchManualTransfersInput,
  options?: OriginalQueryOptions[1]
) =>
  useSearchManualTransfersApiV1AdminMarketingManualTransfersGet(
    params ? mapSearchManualTransfersInput(params) : undefined,
    {
      query: {
        queryKey: ['manual-transfers', params],
        ...options?.query,
        select: ({ items, ...data }) => ({
          ...data,
          rows: items?.map(mapManualTransfer) ?? [],
        }),
      },
    }
  );
