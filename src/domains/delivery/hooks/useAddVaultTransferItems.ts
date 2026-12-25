import type { AddVaultTransferItemRestInputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { addVaultTransferItemsApiV1AdminDeliveryTransfersTransferUuidItemsPost } from '@/api/generated/api';

import { invalidateAfterVaultTransferMutation } from './internal-invalidations';

/**
 * Attach pieces to a pending transfer by serial number. Returns the refreshed
 * transfer detail.
 */
export const useAddVaultTransferItems = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['addVaultTransferItems'],
    mutationFn: ({
      transferUuid,
      data,
    }: {
      transferUuid: string;
      data: AddVaultTransferItemRestInputDTOV1;
    }) => addVaultTransferItemsApiV1AdminDeliveryTransfersTransferUuidItemsPost(transferUuid, data),
    onSuccess: () => invalidateAfterVaultTransferMutation(queryClient),
  });
};
