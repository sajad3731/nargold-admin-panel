import type {
  VaultTransferDetailOutputDTOV1,
  VaultTransferItemOutputDTOV1,
} from '@/api/generated/api';

import type { MetalPrecisionResolver } from '@/utils/number';

import {
  formatGrams,
  PURITY_REFERENCE,
  purityEquivalentGrams,
  purityEquivalentRawGrams,
  sumGrams,
} from '@/utils/number';

//-------------------------------------------------------------------------
// A transfer can mix metals and karats, so precision is resolved per row rather
// than once for the whole transfer. The resolver is supplied by the caller
// because the DTO carries no `metal_meta` of its own — see `useMetalPrecision`.

/**
 * `VaultTransferItemOutputDTOV1` with its original snake_case keys, where
 * `vault_transfer_item_uuid` is exposed as `id` (the remove-item endpoint's
 * key), `purity_equivalent_grams` is derived, and `purity_reference` says which
 * عیار that figure is expressed at (۷۵۰ gold / ۹۹۹ silver).
 *
 * `precision` is the metal's gram precision and every displayed gram figure is
 * cut to it — a backend value included. It is the backend's own statement of how
 * many decimals mean anything for this metal, so showing more is noise. The
 * totals below are summed from the DTO's untruncated figures rather than from
 * these, so no raw companion is needed here.
 */
export type MappedVaultTransferItem = ReturnType<typeof mapVaultTransferItem>;

export const mapVaultTransferItem = (
  { vault_transfer_item_uuid, unit_net_weight_grams, ...item }: VaultTransferItemOutputDTOV1,
  precision?: string | null
) => ({
  id: vault_transfer_item_uuid,
  unit_net_weight_grams: formatGrams(unit_net_weight_grams, precision),
  purity_equivalent_grams: purityEquivalentGrams(
    unit_net_weight_grams,
    item.karat,
    item.metal_type,
    precision
  ),
  purity_reference: PURITY_REFERENCE[item.metal_type].label,
  ...item,
});

/**
 * `VaultTransferDetailOutputDTOV1` with its original snake_case keys, where
 * `vault_transfer_uuid` is exposed as `id`, the total weight is trimmed for
 * display, items are mapped, and the purity-equivalent total is derived.
 *
 * A transfer can mix metals, so `total_purity_reference` is only set when every
 * item shares one — otherwise the total mixes ۷۵۰- and ۹۹۹-equivalents and there
 * is no single عیار to honestly label it with.
 */
export type MappedVaultTransferDetail = ReturnType<typeof mapVaultTransferDetail>;

export const mapVaultTransferDetail = (
  {
    vault_transfer_uuid,
    total_net_weight_grams,
    items,
    ...transfer
  }: VaultTransferDetailOutputDTOV1,
  metalPrecision?: MetalPrecisionResolver
) => {
  const precisionOf = ({ metal_type, karat }: VaultTransferItemOutputDTOV1) =>
    metalPrecision?.(metal_type, karat);

  const mappedItems = items.map((item) => mapVaultTransferItem(item, precisionOf(item)));
  const references = new Set(mappedItems.map(({ purity_reference }) => purity_reference));

  // The transfer's own `metal_type` is null for a mixed transfer, so the totals
  // fall back to the first item's precision — they are a single figure and there
  // is only one precision to render them at.
  const totalPrecision = items.length ? precisionOf(items[0]) : undefined;

  return {
    id: vault_transfer_uuid,
    total_net_weight_grams: formatGrams(total_net_weight_grams, totalPrecision),
    // Summed from the UNTRUNCATED equivalents and truncated once, so the total
    // doesn't drift by a rounding step per row.
    total_purity_equivalent_grams: sumGrams(
      items.map((item) =>
        purityEquivalentRawGrams(item.unit_net_weight_grams, item.karat, item.metal_type)
      ),
      totalPrecision
    ),
    total_purity_reference: references.size === 1 ? [...references][0] : null,
    items: mappedItems,
    ...transfer,
  };
};
