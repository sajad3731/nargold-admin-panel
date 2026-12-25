import type {
  SearchVaultInventoryApiV1AdminDeliveryVaultsVaultUuidInventoryGetParams as SearchVaultInventoryParams,
  VaultInventoryItemOutputDTOV1,
} from '@/api/generated/api';

import { formatGrams, resolveMetalPrecision } from '@/utils/number';
import { sortOrderCorrection } from '@/utils/table';

//-------------------------------------------------------------------------

export interface MappedSearchVaultInventoryInput extends SearchVaultInventoryParams {
  orderBy?: SearchVaultInventoryParams['sort_column'];
  order?: SearchVaultInventoryParams['sort_order'];
}

export const mapSearchVaultInventoryInput = ({
  orderBy,
  order,
  ...input
}: MappedSearchVaultInventoryInput): SearchVaultInventoryParams => ({
  sort_column: orderBy,
  sort_order: order !== undefined ? sortOrderCorrection(order) : undefined,
  ...input,
});

//-------------------------------------------------------------------------

/**
 * `VaultInventoryItemOutputDTOV1` with its original snake_case keys, where
 * `physical_product_uuid` is exposed as `id` and `nominal_weight_grams` is
 * trimmed for display. The count fields (`available` / `reserved` / `gross`)
 * are plain numbers and pass through untouched.
 *
 * The card shows «تعداد = وزن» per bucket, so the two bucket weights are derived
 * here rather than in the view: every piece in a bucket has the same nominal
 * weight, so the weight is just `count × nominal`, trimmed to the metal's own
 * precision (`precision`, off the group's `metal_meta`) — which every gram figure
 * on the row is cut to, the backend's own `nominal_weight_grams` included: the
 * meta is its statement of how many decimals mean anything for this metal.
 *
 * `raw_nominal_weight_grams` keeps the untruncated figure for the قطعات
 * drill-down, which filters pieces by an EXACT weight match: a truncated value
 * is a display artefact and would match nothing on the API side.
 */
export type MappedSearchVaultInventoryItem = ReturnType<typeof mapSearchVaultInventoryItem>;

export const mapSearchVaultInventoryItem = (
  { physical_product_uuid, nominal_weight_grams, ...item }: VaultInventoryItemOutputDTOV1,
  precision?: string | null
) => {
  // `count × nominal` is float, so it needs a precision to land on: the metal's
  // own when the group carried one, the config default otherwise.
  const bucketGrams = (count: number) =>
    formatGrams(String(count * Number(nominal_weight_grams)), resolveMetalPrecision(precision));

  return {
    id: physical_product_uuid,
    nominal_weight_grams: formatGrams(nominal_weight_grams, precision),
    raw_nominal_weight_grams: nominal_weight_grams,
    available_grams: bucketGrams(item.available_pieces),
    reserved_grams: bucketGrams(item.reserved_pieces),
    ...item,
  };
};
