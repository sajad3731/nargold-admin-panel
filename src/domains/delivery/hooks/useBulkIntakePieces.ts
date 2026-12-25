import type { BulkIntakePiecesRestInputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { bulkIntakePiecesApiV1AdminDeliveryPiecesBulkPost } from '@/api/generated/api';

import { invalidateAfterPieceIntakeMutation } from './internal-invalidations';

/**
 * Intake several physical pieces in one call, each row carrying its own serial
 * number and product spec. Same effect as the intake-sheet upload, minus the
 * file: every row becomes an INITIATE piece, so the piece searches go stale.
 */
export const useBulkIntakePieces = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['bulkIntakePieces'],
    mutationFn: (data: BulkIntakePiecesRestInputDTOV1) =>
      bulkIntakePiecesApiV1AdminDeliveryPiecesBulkPost(data),
    onSuccess: () => invalidateAfterPieceIntakeMutation(queryClient),
  });
};
