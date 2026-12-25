import { useGetManualTransferApiV1AdminMarketingManualTransfersManualTransferUuidGet } from '@/api/generated/api';

import { mapManualTransferDetail } from '../mappers/manual-transfer.mapper';

type OriginalQueryOptions = Parameters<
  typeof useGetManualTransferApiV1AdminMarketingManualTransfersManualTransferUuidGet
>;

export const useManualTransfer = (
  manualTransferId?: string | null,
  options?: OriginalQueryOptions[1]
) =>
  useGetManualTransferApiV1AdminMarketingManualTransfersManualTransferUuidGet(
    manualTransferId || '',
    {
      query: {
        queryKey: ['manual-transfer', manualTransferId],
        ...options?.query,
        select: mapManualTransferDetail,
        enabled: Boolean(manualTransferId),
      },
    }
  );
