import type {
  CurrencyType,
  OTCFeeConfigOutputDTOV1,
  SearchOTCFeeConfigsSortColumnsType,
  SearchOtcFeeConfigsApiV1AdminOtcFeeConfigsGetParams,
} from '@/api/generated/api';
import type { SortDirection } from '@mui/material/TableCell';

import { formatAmountByCurrency, percent } from '@/utils/number';
import { sortOrderCorrection, tablePageCorrection } from '@/utils/table';

// ----------------------------------------------------------------------------- //

const searchFeeConfigsSortMapper: Partial<
  Record<string, Partial<SearchOTCFeeConfigsSortColumnsType>>
> = {
  createdAt: 'created_at',
  updatedAt: 'updated_at',
};

// ----------------------------------------------------------------------------- //

export interface MappedSearchFeeConfigsInput {
  page?: number;
  rowsPerPage?: number;
  orderBy?: string;
  order?: SortDirection;
  baseCurrency?: CurrencyType | null;
  quoteCurrency?: CurrencyType | null;
  isActive?: boolean | null;
  isArchived?: boolean;
}

export const mapSearchFeeConfigsInput = (
  input: MappedSearchFeeConfigsInput
): SearchOtcFeeConfigsApiV1AdminOtcFeeConfigsGetParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  sort_column: input.orderBy ? searchFeeConfigsSortMapper[input.orderBy] : undefined,
  sort_order: input.order !== undefined ? sortOrderCorrection(input.order) : undefined,
  base_currency: input.baseCurrency,
  quote_currency: input.quoteCurrency,
  is_active: input.isActive,
  include_archived: input.isArchived,
});

// ----------------------------------------------------------------------------- //

export type MappedSearchFeeConfigs = ReturnType<typeof mapSearchFeeConfigs>;

export const mapSearchFeeConfigs = (config: OTCFeeConfigOutputDTOV1) => ({
  id: config.otc_fee_config_uuid,
  baseCurrency: config.base_currency_type,
  quoteCurrency: config.quote_currency_type,
  // Backend stores rates as a fraction (e.g. 0.01); show as 1 (with a % adornment).
  buyFeeRate: percent(config.buy_fee_rate, undefined, true),
  sellFeeRate: percent(config.sell_fee_rate, undefined, true),
  // Floor amounts denominated in the quote currency: an IRR floor arrives in rial
  // and is shown as toman, any other currency is cut to its own precision.
  minimumBuyFeeAmount: formatAmountByCurrency(
    config.minimum_buy_fee_amount,
    config.quote_currency_type,
    config.quote_currency_meta
  ),
  minimumSellFeeAmount: formatAmountByCurrency(
    config.minimum_sell_fee_amount,
    config.quote_currency_type,
    config.quote_currency_meta
  ),
  isActive: config.is_active,
  isArchived: config.is_archived,
  originId: config.origin_uuid,
  createdAt: config.created_at,
  updatedAt: config.updated_at,
  createdByAdmin: config.created_by_admin,
  updatedByAdmin: config.updated_by_admin,
  baseCurrencyData: config.base_currency_meta,
  quoteCurrencyData: config.quote_currency_meta,
});
