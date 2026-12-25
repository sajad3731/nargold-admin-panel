import type {
  SearchVaultTransfersApiV1AdminDeliveryTransfersGetParams as SearchVaultTransfersParams,
  VaultTransferListItemOutputDTOV1,
} from '@/api/generated/api';

import type { MetalPrecisionResolver } from '@/utils/number';

import { formatGrams } from '@/utils/number';
import { sortOrderCorrection, tablePageCorrection } from '@/utils/table';

//-------------------------------------------------------------------------

export interface MappedSearchVaultTransfersInput extends SearchVaultTransfersParams {
  page?: SearchVaultTransfersParams['page'];
  rowsPerPage?: SearchVaultTransfersParams['page_size'];
  orderBy?: SearchVaultTransfersParams['sort_column'];
  order?: SearchVaultTransfersParams['sort_order'];
}

export const mapSearchVaultTransfersInput = ({
  page,
  rowsPerPage,
  orderBy,
  order,
  ...input
}: MappedSearchVaultTransfersInput): SearchVaultTransfersParams => ({
  page: tablePageCorrection(page),
  page_size: rowsPerPage,
  sort_column: orderBy,
  sort_order: order !== undefined ? sortOrderCorrection(order) : undefined,
  ...input,
});

//-------------------------------------------------------------------------

/**
 * `VaultTransferListItemOutputDTOV1` with its original snake_case keys, where
 * `vault_transfer_uuid` is exposed as `id` and the total weight is cut to its
 * metal's precision. All other keys pass through untouched.
 *
 * The row's `metal_type` is null for a transfer that mixes metals — there is then
 * no one precision to render its single total at, so it falls back to the config
 * default. The DTO carries no meta, so the caller supplies the resolver.
 */
export interface MappedSearchVaultTransfer extends Omit<
  VaultTransferListItemOutputDTOV1,
  'vault_transfer_uuid'
> {
  id: VaultTransferListItemOutputDTOV1['vault_transfer_uuid'];
}

export const mapSearchVaultTransfer = (
  { vault_transfer_uuid, total_net_weight_grams, ...transfer }: VaultTransferListItemOutputDTOV1,
  metalPrecision?: MetalPrecisionResolver
): MappedSearchVaultTransfer => ({
  id: vault_transfer_uuid,
  total_net_weight_grams: formatGrams(
    total_net_weight_grams,
    transfer.metal_type ? metalPrecision?.(transfer.metal_type) : undefined
  ),
  ...transfer,
});
