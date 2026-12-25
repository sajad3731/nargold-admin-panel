import type { BulkAssignInitiatePiecesToVaultRestInputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { bulkAssignInitiatePiecesToVaultApiV1AdminDeliveryPiecesAssignVaultPost } from '@/api/generated/api';

import { invalidateAfterPieceIntakeMutation } from './internal-invalidations';

/**
 * Move INITIATE pieces into a vault in one call, by serial number. This is what
 * turns freshly minted pieces into vault stock, so the piece searches and the
 * vault inventories both go stale afterwards.
 */
export const useAssignPiecesToVault = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['assignPiecesToVault'],
    mutationFn: (data: BulkAssignInitiatePiecesToVaultRestInputDTOV1) =>
      bulkAssignInitiatePiecesToVaultApiV1AdminDeliveryPiecesAssignVaultPost(data),
    onSuccess: () => invalidateAfterPieceIntakeMutation(queryClient),
  });
};
