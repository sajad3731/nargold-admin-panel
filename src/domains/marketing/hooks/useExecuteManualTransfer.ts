import type { ManualTransferRestInputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { executeManualTransferApiV1AdminMarketingManualTransfersPost } from '@/api/generated/api';

import { mapManualTransferInput } from '../mappers/manual-transfer.mapper';
import { invalidateAfterManualTransferChange } from './internal-invalidations';

/** The transfer itself — one payment per recipient, out of the sender's account. */
export const useExecuteManualTransfer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['executeManualTransfer'],
    mutationFn: (input: ManualTransferRestInputDTOV1) =>
      executeManualTransferApiV1AdminMarketingManualTransfersPost(mapManualTransferInput(input)),
    onSuccess: () => invalidateAfterManualTransferChange(queryClient),
  });
};
