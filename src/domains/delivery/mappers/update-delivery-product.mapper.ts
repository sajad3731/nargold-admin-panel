import type { UpdateProductRestInputDTOV1 } from '@/api/generated/api';
import type { MappedSearchDeliveryProduct } from '@/domains/delivery/mappers/search-delivery-products.mapper';

import { percent } from '@/utils/number';

//-------------------------------------------------------------------------
// The delivery-settings table edits one field of the product catalog: کارمزد
// ساخت. Both directions live here rather than in the page so the unit decision
// is stated once.
//
// The form works in percent. The rate → percent step already happened in
// `mapSearchDeliveryProduct`, which is what seeds these rows, so only the way
// out converts back (`1` → `0.01`).
//-------------------------------------------------------------------------

/** One editable row of the settings form, seeded from a catalog product. */
export interface DeliveryProductSettingsRow {
  physicalProductUuid: string;
  /** Percent as the raw input string; '' when the field is empty. */
  makingFeePercent: string;
}

export const mapDeliveryProductToSettingsRow = (
  product: Pick<MappedSearchDeliveryProduct, 'id' | 'making_fee_percent'>
): DeliveryProductSettingsRow => ({
  physicalProductUuid: product.id,
  makingFeePercent: product.making_fee_percent,
});

/**
 * Settings row → `PATCH /admin/delivery/products/{uuid}` body.
 *
 * A cleared field is omitted rather than sent as 0 — this is a PATCH, and
 * "the operator emptied the input" is not "the fee is zero".
 */
export const mapUpdateDeliveryProductInput = ({
  makingFeePercent,
}: Partial<Pick<DeliveryProductSettingsRow, 'makingFeePercent'>>): UpdateProductRestInputDTOV1 =>
  makingFeePercent ? { making_fee_percent: percent(makingFeePercent) } : {};
