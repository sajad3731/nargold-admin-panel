import type {
  DeliveryConfigOutputDTOV1,
  KYCLevelType,
  ReplaceDeliveryConfigRestInputDTOV1,
} from '@/api/generated/api';

import { normalizeAndTrimDecimal } from '@/utils/number';

//-------------------------------------------------------------------------
// The delivery config is a single record edited as one form. `PATCH` merges, so
// the body carries only the fields the user actually edited — an omitted key is
// left untouched, and only an explicit null clears a value. Both directions live
// here so that stays stated once.
//
// Grams are weights: they travel as strings and are trimmed (never rounded) so a
// backend "1.500" and a re-saved "1.5" are the same value. These two are the only
// metal-agnostic weights in the domain — one config covers gold and silver orders
// alike — so there is no metal whose precision could apply, and they are left at
// full length rather than cut by `CONFIG.metalPrecision`: that default is a guess
// of ours, and a guess must never truncate a figure the backend actually sent.
// A gram precision has been requested on this endpoint; cut both to it once it
// lands, the same as every other weight in the domain.
// The two caps are genuinely nullable: null means "no cap", different from 0.
//-------------------------------------------------------------------------

export type MappedDeliveryConfig = ReturnType<typeof mapDeliveryConfig>;

export const mapDeliveryConfig = (config: DeliveryConfigOutputDTOV1) => ({
  ...config,
  shipping_fee_grams: normalizeAndTrimDecimal(config.shipping_fee_grams),
  max_order_grams: normalizeAndTrimDecimal(config.max_order_grams),
});

/**
 * The delivery-config form. Only the fields a screen actually edits are ever
 * filled in — `mapUpdateDeliveryConfigInput` takes a `Partial` of this and puts
 * exactly those keys in the PATCH body.
 */
export interface DeliveryConfigFormValues {
  isPickupEnabled: boolean;
  isShipEnabled: boolean;
  minKycLevel: KYCLevelType;
  shippingFeeGrams: string;
  /** Empty string = no cap. */
  maxOrderGrams: string;
  /** null = no cap. */
  maxOrderPieces: number | null;
}

/**
 * Form values → `PATCH /admin/delivery/config` body.
 *
 * Takes a partial: pass only the fields that were edited. A key left out of the
 * argument is left out of the body, which is what tells the backend "unchanged".
 * A cleared cap is a different thing — it is sent as an explicit null.
 */
export const mapUpdateDeliveryConfigInput = (
  values: Partial<DeliveryConfigFormValues>
): ReplaceDeliveryConfigRestInputDTOV1 => {
  const body: ReplaceDeliveryConfigRestInputDTOV1 = {};

  if (values.isPickupEnabled !== undefined) body.is_pickup_enabled = values.isPickupEnabled;
  if (values.isShipEnabled !== undefined) body.is_ship_enabled = values.isShipEnabled;
  if (values.minKycLevel !== undefined) body.min_kyc_level = values.minKycLevel;

  if (values.shippingFeeGrams !== undefined) {
    body.shipping_fee_grams = normalizeAndTrimDecimal(values.shippingFeeGrams) || '0';
  }

  if (values.maxOrderGrams !== undefined) {
    body.max_order_grams = values.maxOrderGrams.trim()
      ? normalizeAndTrimDecimal(values.maxOrderGrams)
      : null;
  }

  if (values.maxOrderPieces !== undefined) body.max_order_pieces = values.maxOrderPieces;

  return body;
};
