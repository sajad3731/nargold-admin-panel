import { useMutation, useQueryClient } from '@tanstack/react-query';

import { dispatchVaultTransferApiV1AdminDeliveryTransfersTransferUuidDispatchPost } from '@/api/generated/api';

import { invalidateAfterVaultTransferMutation } from './internal-invalidations';

/**
 * Dispatch a pending transfer (PENDING → IN_TRANSIT). The pieces leave the
 * source vault at this point; receipt at the destination is a separate
 * OTP-guarded step.
 */
export const useDispatchVaultTransfer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['dispatchVaultTransfer'],
    mutationFn: (transferUuid: string) =>
      dispatchVaultTransferApiV1AdminDeliveryTransfersTransferUuidDispatchPost(transferUuid),
    onSuccess: () => invalidateAfterVaultTransferMutation(queryClient),
  });
};
