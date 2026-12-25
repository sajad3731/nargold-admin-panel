import type { UseQueryOptions } from '@tanstack/react-query';
import type {
  GetOtcDiscountApiV1AdminOtcDiscountsOtcDiscountUuidGetQueryError,
  OTCDiscountOutputDTOV1,
} from '@/api/generated/api';

import { useGetOtcDiscountApiV1AdminOtcDiscountsOtcDiscountUuidGet } from '@/api/generated/api';

import {
  mapSearchDiscounts,
  type MappedSearchDiscounts,
} from '@/domains/discounts/mappers/search-discounts.mapper';

type DetailQueryOptions = Partial<
  UseQueryOptions<
    OTCDiscountOutputDTOV1,
    GetOtcDiscountApiV1AdminOtcDiscountsOtcDiscountUuidGetQueryError,
    MappedSearchDiscounts
  >
>;

export const useDiscountDetail = (
  discountUuid: string | null,
  options?: { query?: DetailQueryOptions }
) =>
  useGetOtcDiscountApiV1AdminOtcDiscountsOtcDiscountUuidGet<MappedSearchDiscounts>(
    discountUuid ?? '',
    {
      query: {
        enabled: !!discountUuid,
        queryKey: ['discounts', 'discount', discountUuid],
        ...options?.query,
        select: (data: OTCDiscountOutputDTOV1) => mapSearchDiscounts(data),
      },
    }
  );
