import type {
  SearchVaultsApiV1AdminDeliveryVaultsGetParams,
  VaultListItemOutputDTOV1,
} from '@/api/generated/api';

import type { MetalPrecisionResolver } from '@/utils/number';

import { formatGrams } from '@/utils/number';
import { sortOrderCorrection, tablePageCorrection } from '@/utils/table';

//-------------------------------------------------------------------------

export interface MappedSearchVaultsInput extends SearchVaultsApiV1AdminDeliveryVaultsGetParams {
  page?: SearchVaultsApiV1AdminDeliveryVaultsGetParams['page'];
  rowsPerPage?: SearchVaultsApiV1AdminDeliveryVaultsGetParams['page_size'];
  orderBy?: SearchVaultsApiV1AdminDeliveryVaultsGetParams['sort_column'];
  order?: SearchVaultsApiV1AdminDeliveryVaultsGetParams['sort_order'];
}

export const mapSearchVaultsInput = ({
  page,
  rowsPerPage,
  orderBy,
  order,
  ...input
}: MappedSearchVaultsInput): SearchVaultsApiV1AdminDeliveryVaultsGetParams => ({
  page: tablePageCorrection(page),
  page_size: rowsPerPage,
  sort_column: orderBy,
  sort_order: order !== undefined ? sortOrderCorrection(order) : undefined,
  ...input,
});

//-------------------------------------------------------------------------

/**
 * `VaultListItemOutputDTOV1` with its original snake_case keys, where
 * `vault_uuid` is exposed as `id` and the four gram figures are cut to their
 * metal's precision. All other keys pass through untouched.
 *
 * These are metal-level aggregates — a vault's whole gold holding, across every
 * karat in it — so the precision is resolved by metal alone. The DTO carries no
 * meta, so the caller supplies the resolver (`useMetalPrecision`).
 */
export interface MappedSearchVault extends Omit<VaultListItemOutputDTOV1, 'vault_uuid'> {
  id: VaultListItemOutputDTOV1['vault_uuid'];
}

export const mapSearchVault = (
  {
    vault_uuid,
    gold_inventory_grams,
    silver_inventory_grams,
    gold_reserved_grams,
    silver_reserved_grams,
    ...vault
  }: VaultListItemOutputDTOV1,
  metalPrecision?: MetalPrecisionResolver
): MappedSearchVault => {
  const gold = metalPrecision?.('GOLD');
  const silver = metalPrecision?.('SILVER');

  return {
    id: vault_uuid,
    gold_inventory_grams: formatGrams(gold_inventory_grams, gold),
    silver_inventory_grams: formatGrams(silver_inventory_grams, silver),
    gold_reserved_grams: formatGrams(gold_reserved_grams, gold),
    silver_reserved_grams: formatGrams(silver_reserved_grams, silver),
    ...vault,
  };
};
