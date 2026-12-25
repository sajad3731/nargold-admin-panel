import type {
  DeliveryOrderOutputDTOV1,
  SearchDeliveryOrdersApiV1AdminDeliveryOrdersGetParams,
} from '@/api/generated/api';

import type { MetalPrecisionResolver } from '@/utils/number';

import { formatGrams } from '@/utils/number';
import { sortOrderCorrection, tablePageCorrection } from '@/utils/table';

//-------------------------------------------------------------------------

export interface MappedSearchDeliveryOrdersInput extends SearchDeliveryOrdersApiV1AdminDeliveryOrdersGetParams {
  page?: SearchDeliveryOrdersApiV1AdminDeliveryOrdersGetParams['page'];
  rowsPerPage?: SearchDeliveryOrdersApiV1AdminDeliveryOrdersGetParams['page_size'];
  orderBy?: SearchDeliveryOrdersApiV1AdminDeliveryOrdersGetParams['sort_column'];
  order?: SearchDeliveryOrdersApiV1AdminDeliveryOrdersGetParams['sort_order'];
}

export const mapSearchDeliveryOrdersInput = ({
  page,
  rowsPerPage,
  orderBy,
  order,
  ...input
}: MappedSearchDeliveryOrdersInput): SearchDeliveryOrdersApiV1AdminDeliveryOrdersGetParams => ({
  page: tablePageCorrection(page),
  page_size: rowsPerPage,
  sort_column: orderBy,
  sort_order: order !== undefined ? sortOrderCorrection(order) : undefined,
  ...input,
});

//-------------------------------------------------------------------------

/**
 * `DeliveryOrderOutputDTOV1` with its original snake_case keys, where
 * `delivery_order_uuid` is exposed as `id` and the total weight is cut for
 * display.
 *
 * Precision follows the usual chain: the row's own `metal_meta` when the
 * response carries one, else the currencies config by the row's own
 * (metal, karat) — both of which the row also carries.
 */
export type MappedSearchDeliveryOrder = ReturnType<typeof mapSearchDeliveryOrder>;

export const mapSearchDeliveryOrder = (
  { delivery_order_uuid, total_product_grams, ...order }: DeliveryOrderOutputDTOV1,
  metalPrecision?: MetalPrecisionResolver
) => ({
  id: delivery_order_uuid,
  total_product_grams: formatGrams(
    total_product_grams,
    order.metal_meta?.precision ?? metalPrecision?.(order.metal_type, order.karat)
  ),
  ...order,
});
