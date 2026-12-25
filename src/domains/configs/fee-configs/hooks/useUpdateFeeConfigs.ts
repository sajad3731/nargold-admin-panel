import type { UseMutationOptions } from '@tanstack/react-query';
import type { OTCFeeConfigOutputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateOtcFeeConfigApiV1AdminOtcFeeConfigsOtcFeeConfigUuidPut } from '@/api/generated/api';

import {
  mapUpdateFeeConfigsInput,
  type MappedUpdateFeeConfigsInput,
} from '@/domains/configs/fee-configs/mappers/update-fee-configs.mapper';

type OnSuccessCallback = (
  data: OTCFeeConfigOutputDTOV1,
  variables: MappedUpdateFeeConfigsInput,
  context: unknown
) => void;

type UseUpdateFeeConfigsOptions = Omit<
  UseMutationOptions<OTCFeeConfigOutputDTOV1, any, MappedUpdateFeeConfigsInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useUpdateFeeConfigs = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseUpdateFeeConfigsOptions
) => {
  const queryClient = useQueryClient();
  return useMutation<OTCFeeConfigOutputDTOV1, any, MappedUpdateFeeConfigsInput, unknown>({
    mutationKey: ['updateOtcFeeConfigApiV1AdminOtcFeeConfigsOtcFeeConfigUuidPut'],
    mutationFn: (rawData: MappedUpdateFeeConfigsInput) => {
      const { id, ...data } = mapUpdateFeeConfigsInput(rawData);
      return updateOtcFeeConfigApiV1AdminOtcFeeConfigsOtcFeeConfigUuidPut(id, data, signal);
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['fee-configs'] });
    },
    ...options,
  });
};
