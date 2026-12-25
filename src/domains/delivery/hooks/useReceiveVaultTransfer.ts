import type { ReceiveVaultTransferRestInputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { receiveVaultTransferApiV1AdminDeliveryTransfersTransferUuidReceivePost } from '@/api/generated/api';

import { invalidateAfterVaultTransferMutation } from './internal-invalidations';

/**
 * Take delivery of an IN_TRANSIT transfer at its destination (IN_TRANSIT →
 * RECEIVED). Requires the OTP `nonce_code` (from `useIssueVaultTransferOtp`)
 * plus the user-entered `otp_code`. The pieces land in the destination vault at
 * this point, so the vault lists, inventories and piece searches all refetch.
 */
export const useReceiveVaultTransfer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['receiveVaultTransfer'],
    mutationFn: ({
      transferUuid,
      data,
    }: {
      transferUuid: string;
      data: ReceiveVaultTransferRestInputDTOV1;
    }) =>
      receiveVaultTransferApiV1AdminDeliveryTransfersTransferUuidReceivePost(transferUuid, data),
    onSuccess: () => invalidateAfterVaultTransferMutation(queryClient),
  });
};
