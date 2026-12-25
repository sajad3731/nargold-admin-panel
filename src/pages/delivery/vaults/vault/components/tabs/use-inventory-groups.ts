import type { MetalType, ProductFormType } from '@/api/generated/api';
import type { MappedSearchVaultInventoryItem } from '@/domains/delivery/mappers/search-vault-inventory.mapper';

import { useSearchVaultInventory } from '@/domains/delivery/hooks/useSearchVaultInventory';

// ─────────────────────────────────────────────────────────────────────────────
// موجودی خزانه — the card view's shapes and the query that fills them.
//
// These are view-models, not DTOs: the endpoint counts pieces per bucket, while
// the card shows «تعداد = وزن» per bucket. Everything they are built from comes
// from the API types (`MetalType`, `MappedSearchVaultInventoryItem`).
// ─────────────────────────────────────────────────────────────────────────────

export type InventoryQuantity = {
  /** تعداد (عدد) */
  count: number;
  /** وزن (گرم) — display-ready, trimmed to the metal's precision by the mapper */
  weight: string;
};

export type InventoryItem = {
  id: string;
  /** نام محصول, already localized by the API (e.g. شمش طلا) */
  title: string;
  /** عیار — rendered with a unit for gold, bare for silver */
  caliber: number;
  /** وزن هر قطعه (گرم) — display-ready */
  weight: string;
  /**
   * The same weight untruncated. Not rendered: the قطعات drill-down filters on
   * an exact weight match, and the display figure is cut to the metal's
   * precision, which would match nothing.
   */
  rawWeight: string;
  /** شکل محصول — not shown on the card, but part of the قطعات drill-down */
  formType: ProductFormType;
  /** در دسترس */
  available: InventoryQuantity;
  /** رزرو شده */
  reserved: InventoryQuantity;
};

export type InventoryGroup = {
  metal: MetalType;
  /** i18n key for the group heading (gold / silver) */
  titleKey: string;
  items: InventoryItem[];
};

// ─────────────────────────────────────────────────────────────────────────────

/** i18n key for each card heading. */
const METAL_TITLE_KEY: Record<MetalType, string> = {
  GOLD: 'gold',
  SILVER: 'silver',
};

/**
 * Pure reshaping — the bucket weights («تعداد = وزن») are computed in the mapper,
 * where the group's `metal_meta` precision is in scope, so nothing here does
 * gram arithmetic.
 */
const toInventoryItem = (item: MappedSearchVaultInventoryItem): InventoryItem => ({
  id: item.id,
  title: item.title,
  caliber: item.karat,
  weight: item.nominal_weight_grams,
  rawWeight: item.raw_nominal_weight_grams,
  formType: item.form_type,
  available: { count: item.available_pieces, weight: item.available_grams },
  reserved: { count: item.reserved_pieces, weight: item.reserved_grams },
});

/**
 * موجودی خزانه, one card per metal. The endpoint already splits its rows into
 * `gold` / `silver` groups, so this only reshapes each group's rows into the
 * card's view-model — the metal comes off the group itself.
 */
export const useInventoryGroups = (vaultUuid?: string | null) => {
  const { data, isLoading } = useSearchVaultInventory(vaultUuid);

  const groups: InventoryGroup[] = [data?.gold, data?.silver]
    .filter((group) => group !== undefined)
    .map((group) => ({
      metal: group.metal_type,
      titleKey: METAL_TITLE_KEY[group.metal_type],
      items: group.items.map(toInventoryItem),
    }))
    // A metal the vault holds nothing of gets no card at all.
    .filter((group) => group.items.length > 0);

  return {
    groups,
    isLoading,
  };
};
