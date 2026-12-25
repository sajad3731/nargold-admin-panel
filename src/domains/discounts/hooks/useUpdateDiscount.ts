import type {
  BodyUpdateOtcDiscountApiV1AdminOtcDiscountsOtcDiscountUuidPut,
  OTCDiscountOutputDTOV1,
} from '@/api/generated/api';
import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateOtcDiscountApiV1AdminOtcDiscountsOtcDiscountUuidPut } from '@/api/generated/api';

import type { MappedCreateDiscount } from '@/domains/discounts/mappers/create-discount.mapper';
import {
  mapCreateDiscount,
  mapCreateDiscountInput,
} from '@/domains/discounts/mappers/create-discount.mapper';

type OnSuccessCallback = (
  data: MappedCreateDiscount,
  variables: useUpdateDiscountInput,
  context: unknown
) => void;

type UseCreateDiscountOptions = Omit<
  UseMutationOptions<OTCDiscountOutputDTOV1, any, useUpdateDiscountInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

type useUpdateDiscountInput = {
  uuid: string;
  data: BodyUpdateOtcDiscountApiV1AdminOtcDiscountsOtcDiscountUuidPut;
};

export const useUpdateDiscount = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseCreateDiscountOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<OTCDiscountOutputDTOV1, any, useUpdateDiscountInput, unknown>({
    mutationKey: ['updateOtcDiscount'],
    mutationFn: ({ uuid, data }: useUpdateDiscountInput) =>
      updateOtcDiscountApiV1AdminOtcDiscountsOtcDiscountUuidPut(
        uuid,
        mapCreateDiscountInput(data),
        signal
      ),
    onSuccess: (data, variables, context) => {
      onSuccess?.(mapCreateDiscount(data), variables, context);
      queryClient.invalidateQueries({ queryKey: ['discounts'] });
    },
    ...options,
  });
};
