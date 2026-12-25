import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { OTCFeeConfigOutputDTOV1 } from '@/api/generated/api';
import { createOtcFeeConfigApiV1AdminOtcFeeConfigsPost } from '@/api/generated/api';

import {
  mapCreateFeeConfigsInput,
  type MappedCreateFeeConfigsInput,
} from '@/domains/configs/fee-configs/mappers/create-fee-configs.mapper';

type OnSuccessCallback = (
  data: OTCFeeConfigOutputDTOV1,
  variables: MappedCreateFeeConfigsInput,
  context: unknown
) => void;

type UseCreateFeeConfigsOptions = Omit<
  UseMutationOptions<OTCFeeConfigOutputDTOV1, any, MappedCreateFeeConfigsInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useCreateFeeConfigs = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseCreateFeeConfigsOptions
) => {
  const queryClient = useQueryClient();
  return useMutation<OTCFeeConfigOutputDTOV1, any, MappedCreateFeeConfigsInput, unknown>({
    mutationKey: ['createOtcFeeConfigApiV1AdminOtcFeeConfigsPost'],
    mutationFn: (rawData: MappedCreateFeeConfigsInput) =>
      createOtcFeeConfigApiV1AdminOtcFeeConfigsPost(mapCreateFeeConfigsInput(rawData), signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['fee-configs'] });
    },
    ...options,
  });
};
