import type {
  GetVaultApiV1AdminDeliveryVaultsVaultUuidGetQueryError,
  VaultDetailOutputDTOV1,
} from '@/api/generated/api';
import type { UseQueryOptions } from '@tanstack/react-query';

import { useGetVaultApiV1AdminDeliveryVaultsVaultUuidGet } from '@/api/generated/api';

import {
  mapVaultDetail,
  type MappedVaultDetail,
} from '@/domains/delivery/mappers/vault-detail.mapper';

type DetailQueryOptions = Partial<
  UseQueryOptions<
    VaultDetailOutputDTOV1,
    GetVaultApiV1AdminDeliveryVaultsVaultUuidGetQueryError,
    MappedVaultDetail
  >
>;

/**
 * Thin wrapper around the generated get-vault hook. Accepts a nullable uuid,
 * gates the request on it, and maps the response to `MappedVaultDetail`.
 */
export const useVault = (vaultUuid?: string | null, options?: { query?: DetailQueryOptions }) =>
  useGetVaultApiV1AdminDeliveryVaultsVaultUuidGet<MappedVaultDetail>(vaultUuid ?? '', {
    query: {
      enabled: !!vaultUuid,
      queryKey: ['vaults', 'vault', vaultUuid],
      ...options?.query,
      // Passed by reference — see the note in `useDeliveryOrder`.
      select: mapVaultDetail,
    },
  });
