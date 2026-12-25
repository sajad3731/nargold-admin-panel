import type {
  GetVaultTransferApiV1AdminDeliveryTransfersTransferUuidGetQueryError,
  VaultTransferDetailOutputDTOV1,
} from '@/api/generated/api';
import type { UseQueryOptions } from '@tanstack/react-query';

import { useCallback } from 'react';

import { useGetVaultTransferApiV1AdminDeliveryTransfersTransferUuidGet } from '@/api/generated/api';

import { useMetalPrecision } from '@/domains/currencies/hooks/useMetalPrecision';
import {
  mapVaultTransferDetail,
  type MappedVaultTransferDetail,
} from '@/domains/delivery/mappers/vault-transfer-detail.mapper';

type DetailQueryOptions = Partial<
  UseQueryOptions<
    VaultTransferDetailOutputDTOV1,
    GetVaultTransferApiV1AdminDeliveryTransfersTransferUuidGetQueryError,
    MappedVaultTransferDetail
  >
>;

/**
 * Thin wrapper around the generated get-vault-transfer hook. Accepts a nullable
 * uuid, gates the request on it, and maps the response to
 * `MappedVaultTransferDetail`.
 */
export const useVaultTransfer = (
  transferUuid?: string | null,
  options?: { query?: DetailQueryOptions }
) => {
  // A transfer can mix metals, so precision is resolved per item.
  const metalPrecision = useMetalPrecision();

  // Memoised for a stable identity — see the note in `useDeliveryOrder`.
  const select = useCallback(
    (data: VaultTransferDetailOutputDTOV1) => mapVaultTransferDetail(data, metalPrecision),
    [metalPrecision]
  );

  return useGetVaultTransferApiV1AdminDeliveryTransfersTransferUuidGet<MappedVaultTransferDetail>(
    transferUuid ?? '',
    {
      query: {
        enabled: !!transferUuid,
        queryKey: ['vault-transfers', transferUuid],
        ...options?.query,
        select,
      },
    }
  );
};
