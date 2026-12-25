import { useSearchIdentifiedDepositsApiV1AdminFiatIdentifiedDepositsGet } from '@/api/generated/api';

import {
  mapIdentifiedDeposit,
  mapSearchIdentifiedDepositsInput,
  type MappedSearchIdentifiedDepositsInput,
} from '../mappers/search-identified-deposits.mapper';

type OriginalQueryOptions = Parameters<
  typeof useSearchIdentifiedDepositsApiV1AdminFiatIdentifiedDepositsGet
>;

export const useSearchIdentifiedDeposits = (
  params?: MappedSearchIdentifiedDepositsInput,
  options?: OriginalQueryOptions[1]
) =>
  useSearchIdentifiedDepositsApiV1AdminFiatIdentifiedDepositsGet(
    params ? mapSearchIdentifiedDepositsInput(params) : undefined,
    {
      query: {
        queryKey: ['identified-deposits', params],
        ...options?.query,
        select: ({ items, ...data }) => ({
          ...data,
          rows: items?.map(mapIdentifiedDeposit) ?? [],
        }),
      },
    }
  );
