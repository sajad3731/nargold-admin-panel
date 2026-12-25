import { useMutation, useQueryClient } from '@tanstack/react-query';

import { uploadVaultTransferInvoiceApiV1AdminDeliveryTransfersTransferUuidInvoicePost } from '@/api/generated/api';

import { invalidateAfterVaultTransferMutation } from './internal-invalidations';

/**
 * Upload the signed transfer paper (invoice) for one inter-vault transfer. The
 * backend stores the file and hangs its uuid off the transfer, so both the
 * transfer list and the open detail have to refetch afterwards.
 */
export const useUploadVaultTransferInvoice = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['uploadVaultTransferInvoice'],
    mutationFn: ({ transferUuid, file }: { transferUuid: string; file: File }) =>
      uploadVaultTransferInvoiceApiV1AdminDeliveryTransfersTransferUuidInvoicePost(transferUuid, {
        file,
      }),
    onSuccess: () => invalidateAfterVaultTransferMutation(queryClient),
  });
};
