import type { UseMutationOptions } from '@tanstack/react-query';
import {
  createManualFiatWithdrawApiV1AdminFiatWithdrawalsManualPost,
  type FiatWithdrawOutputDTOV1,
} from '@/api/generated/api';
import type { MappedCreateManualFiatWithdrawInput } from '../mappers/fiat.mappers';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { mapCreateManualFiatWithdrawInput } from '../mappers/fiat.mappers';

type OnSuccessCallback = (
  data: FiatWithdrawOutputDTOV1,
  variables: MappedCreateManualFiatWithdrawInput,
  context: unknown
) => void;

type UseCreateManualFiatWithdrawOptions = Omit<
  UseMutationOptions<FiatWithdrawOutputDTOV1, any, MappedCreateManualFiatWithdrawInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useCreateManualFiatWithdraw = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseCreateManualFiatWithdrawOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<FiatWithdrawOutputDTOV1, any, MappedCreateManualFiatWithdrawInput, unknown>({
    mutationKey: ['fiatCreateManualFiatWithdraw'],
    mutationFn: (input) =>
      createManualFiatWithdrawApiV1AdminFiatWithdrawalsManualPost(
        mapCreateManualFiatWithdrawInput(input),
        signal
      ),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      // Invalidate all search queries
      queryClient.invalidateQueries({ queryKey: ['withdrawals'] });
    },
    ...options,
  });
};
