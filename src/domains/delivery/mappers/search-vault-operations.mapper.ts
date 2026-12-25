import type {
  SearchVaultOperationsApiV1AdminDeliveryVaultsVaultUuidOperationsGetParams as SearchVaultOperationsParams,
  VaultOperationOutputDTOV1,
} from '@/api/generated/api';

import type { MetalPrecisionResolver } from '@/utils/number';

import { formatGrams } from '@/utils/number';
import { sortOrderCorrection, tablePageCorrection } from '@/utils/table';

//-------------------------------------------------------------------------

export interface MappedSearchVaultOperationsInput extends SearchVaultOperationsParams {
  page?: SearchVaultOperationsParams['page'];
  rowsPerPage?: SearchVaultOperationsParams['page_size'];
  orderBy?: SearchVaultOperationsParams['sort_column'];
  order?: SearchVaultOperationsParams['sort_order'];
}

export const mapSearchVaultOperationsInput = ({
  page,
  rowsPerPage,
  orderBy,
  order,
  ...input
}: MappedSearchVaultOperationsInput): SearchVaultOperationsParams => ({
  page: tablePageCorrection(page),
  page_size: rowsPerPage,
  sort_column: orderBy,
  sort_order: order !== undefined ? sortOrderCorrection(order) : undefined,
  ...input,
});

//-------------------------------------------------------------------------

/**
 * `VaultOperationOutputDTOV1` with its original snake_case keys, where
 * `piece_movement_uuid` is exposed as `id` and the moved piece's
 * `nominal_weight_grams` is cut for display.
 *
 * Precision follows the usual chain: the row's own `metal_meta` when the
 * response carries one, else the currencies config by the row's `metal_type`.
 * A movement names no karat, so the fallback can only answer at metal level —
 * which `useMetalPrecision` does by giving up when the metal's karats disagree,
 * leaving the figure at full length rather than cutting it wrongly.
 */
export type MappedSearchVaultOperation = ReturnType<typeof mapSearchVaultOperation>;

export const mapSearchVaultOperation = (
  { piece_movement_uuid, nominal_weight_grams, ...operation }: VaultOperationOutputDTOV1,
  metalPrecision?: MetalPrecisionResolver
) => ({
  id: piece_movement_uuid,
  nominal_weight_grams: formatGrams(
    nominal_weight_grams,
    operation.metal_meta?.precision ?? metalPrecision?.(operation.metal_type)
  ),
  ...operation,
});
