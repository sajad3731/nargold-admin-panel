import type { CreateVaultTransferRestInputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createVaultTransferApiV1AdminDeliveryTransfersPost } from '@/api/generated/api';

import { invalidateAfterVaultTransferMutation } from './internal-invalidations';

/**
 * Create a vault-to-vault transfer (status starts at PENDING). Returns the
 * transfer detail; pieces are attached afterwards via add-items.
 */
export const useCreateVaultTransfer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['createVaultTransfer'],
    mutationFn: (data: CreateVaultTransferRestInputDTOV1) =>
      createVaultTransferApiV1AdminDeliveryTransfersPost(data),
    onSuccess: () => invalidateAfterVaultTransferMutation(queryClient),
  });
};
