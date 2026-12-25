import type {
  BodyCreateOtcDiscountApiV1AdminOtcDiscountsPost,
  OTCDiscountOutputDTOV1,
} from '@/api/generated/api';
import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createOtcDiscountApiV1AdminOtcDiscountsPost } from '@/api/generated/api';

import type { MappedCreateDiscount } from '@/domains/discounts/mappers/create-discount.mapper';
import {
  mapCreateDiscount,
  mapCreateDiscountInput,
} from '@/domains/discounts/mappers/create-discount.mapper';

type OnSuccessCallback = (
  data: MappedCreateDiscount,
  variables: BodyCreateOtcDiscountApiV1AdminOtcDiscountsPost,
  context: unknown
) => void;

type UseCreateDiscountOptions = Omit<
  UseMutationOptions<
    OTCDiscountOutputDTOV1,
    any,
    BodyCreateOtcDiscountApiV1AdminOtcDiscountsPost,
    unknown
  >,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useCreateDiscount = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseCreateDiscountOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<
    OTCDiscountOutputDTOV1,
    any,
    BodyCreateOtcDiscountApiV1AdminOtcDiscountsPost,
    unknown
  >({
    mutationKey: ['createOtcDiscount'],
    mutationFn: (data: BodyCreateOtcDiscountApiV1AdminOtcDiscountsPost) =>
      createOtcDiscountApiV1AdminOtcDiscountsPost(mapCreateDiscountInput(data), signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(mapCreateDiscount(data), variables, context);
      queryClient.invalidateQueries({ queryKey: ['discounts'] });
    },
    ...options,
  });
};
