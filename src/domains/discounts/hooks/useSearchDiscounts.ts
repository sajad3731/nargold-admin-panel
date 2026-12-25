import { useSearchOtcDiscountsApiV1AdminOtcDiscountsGet } from '@/api/generated/api';

import {
  mapSearchDiscounts,
  mapSearchDiscountsInput,
  type MappedSearchDiscountsInput,
} from '@/domains/discounts/mappers/search-discounts.mapper';

type OriginalQueryOptions = Parameters<typeof useSearchOtcDiscountsApiV1AdminOtcDiscountsGet>;

export const useSearchDiscounts = (
  params?: MappedSearchDiscountsInput,
  options?: OriginalQueryOptions[1]
) =>
  useSearchOtcDiscountsApiV1AdminOtcDiscountsGet(
    params ? mapSearchDiscountsInput(params) : undefined,
    {
      query: {
        queryKey: ['discounts', params],
        ...options?.query,
        select: ({ items, ...data }) => ({
          ...data,
          rows: items?.map(mapSearchDiscounts) ?? [],
        }),
      },
    }
  );
