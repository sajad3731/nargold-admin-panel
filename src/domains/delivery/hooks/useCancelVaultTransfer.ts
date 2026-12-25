import type { CancelVaultTransferRestInputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { cancelVaultTransferApiV1AdminDeliveryTransfersTransferUuidCancelPost } from '@/api/generated/api';

import { invalidateAfterVaultTransferMutation } from './internal-invalidations';

/** Cancel a pending transfer (e.g. an abandoned draft) with an optional note. */
export const useCancelVaultTransfer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['cancelVaultTransfer'],
    mutationFn: ({
      transferUuid,
      data,
    }: {
      transferUuid: string;
      data?: CancelVaultTransferRestInputDTOV1;
    }) =>
      cancelVaultTransferApiV1AdminDeliveryTransfersTransferUuidCancelPost(
        transferUuid,
        data ?? {}
      ),
    onSuccess: () => invalidateAfterVaultTransferMutation(queryClient),
  });
};
