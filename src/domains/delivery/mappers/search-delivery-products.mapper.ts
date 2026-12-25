import type {
  ProductOutputDTOV1,
  SearchProductsApiV1AdminDeliveryProductsGetParams,
} from '@/api/generated/api';

import type { MetalPrecisionResolver } from '@/utils/number';

import { formatGrams, percent } from '@/utils/number';
import { sortOrderCorrection, tablePageCorrection } from '@/utils/table';

//-------------------------------------------------------------------------

export interface MappedSearchDeliveryProductsInput extends SearchProductsApiV1AdminDeliveryProductsGetParams {
  page?: SearchProductsApiV1AdminDeliveryProductsGetParams['page'];
  rowsPerPage?: SearchProductsApiV1AdminDeliveryProductsGetParams['page_size'];
  orderBy?: SearchProductsApiV1AdminDeliveryProductsGetParams['sort_column'];
  order?: SearchProductsApiV1AdminDeliveryProductsGetParams['sort_order'];
}

export const mapSearchDeliveryProductsInput = ({
  page,
  rowsPerPage,
  orderBy,
  order,
  ...input
}: MappedSearchDeliveryProductsInput): SearchProductsApiV1AdminDeliveryProductsGetParams => ({
  page: tablePageCorrection(page),
  page_size: rowsPerPage,
  sort_column: orderBy,
  sort_order: order !== undefined ? sortOrderCorrection(order) : undefined,
  ...input,
});

//-------------------------------------------------------------------------

/**
 * `ProductOutputDTOV1` with its original snake_case keys, where
 * `physical_product_uuid` is exposed as `id` and the gram figures are trimmed
 * for display. `making_fee_percent` arrives as a rate (`0.01`) and leaves as the
 * percent the admin reads and edits (`1`). All other keys pass through untouched.
 *
 * The precision comes from the product's own category (`physical_product_category
 * .metal_meta`) — this DTO carries its metal meta nested rather than alongside.
 * The resolver is only a stand-in for a category that arrives without meta.
 */
export interface MappedSearchDeliveryProduct extends Omit<
  ProductOutputDTOV1,
  'physical_product_uuid'
> {
  id: ProductOutputDTOV1['physical_product_uuid'];
  /**
   * `nominal_weight_grams` untruncated. Anything that sends a weight BACK to the
   * API — the bullion-strike sheet, an exact-match weight filter — has to use
   * this one: the displayed figure is cut to the metal's precision, and writing
   * a display artefact into a payload records a weight the catalog never had.
   */
  raw_nominal_weight_grams: string;
}

export const mapSearchDeliveryProduct = (
  {
    physical_product_uuid,
    nominal_weight_grams,
    settlement_grams_per_unit,
    making_fee_percent,
    ...product
  }: ProductOutputDTOV1,
  metalPrecision?: MetalPrecisionResolver
): MappedSearchDeliveryProduct => {
  const category = product.physical_product_category;
  const precision =
    category?.metal_meta?.precision ?? metalPrecision?.(category?.metal_type, product.karat);

  return {
    id: physical_product_uuid,
    nominal_weight_grams: formatGrams(nominal_weight_grams, precision),
    raw_nominal_weight_grams: nominal_weight_grams,
    settlement_grams_per_unit: formatGrams(settlement_grams_per_unit, precision),
    making_fee_percent: percent(making_fee_percent, undefined, true),
    ...product,
  };
};
