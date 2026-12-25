import { useMutation, useQueryClient } from '@tanstack/react-query';

import { removeVaultTransferItemApiV1AdminDeliveryTransfersTransferUuidItemsItemUuidDelete } from '@/api/generated/api';

import { invalidateAfterVaultTransferMutation } from './internal-invalidations';

/** Detach a single piece from a pending transfer by its item uuid. */
export const useRemoveVaultTransferItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['removeVaultTransferItem'],
    mutationFn: ({ transferUuid, itemUuid }: { transferUuid: string; itemUuid: string }) =>
      removeVaultTransferItemApiV1AdminDeliveryTransfersTransferUuidItemsItemUuidDelete(
        transferUuid,
        itemUuid
      ),
    onSuccess: () => invalidateAfterVaultTransferMutation(queryClient),
  });
};
