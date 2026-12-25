import type {
  OTCDiscountOutputDTOV1,
  SearchOtcDiscountsApiV1AdminOtcDiscountsGetParams,
} from '@/api/generated/api';
import type { SortDirection } from '@mui/material';

import { toDate } from '@/utils/date';
import { percent, rialToToman } from '@/utils/number';
import { sortOrderCorrection, tablePageCorrection } from '@/utils/table';

// ----------------------------------------------------------------------------- //

export interface MappedSearchDiscountsInput extends SearchOtcDiscountsApiV1AdminOtcDiscountsGetParams {
  rowsPerPage?: SearchOtcDiscountsApiV1AdminOtcDiscountsGetParams['page_size'];
  orderBy?: SearchOtcDiscountsApiV1AdminOtcDiscountsGetParams['sort_column'];
  order?: SortDirection;
}

export const mapSearchDiscountsInput = ({
  page,
  rowsPerPage,
  orderBy,
  order,
  ...input
}: MappedSearchDiscountsInput): SearchOtcDiscountsApiV1AdminOtcDiscountsGetParams => ({
  page: tablePageCorrection(page),
  page_size: rowsPerPage,
  sort_column: orderBy,
  sort_order: order !== undefined ? sortOrderCorrection(order) : undefined,
  ...input,
});

// ----------------------------------------------------------------------------- //

export type MappedSearchDiscounts = ReturnType<typeof mapSearchDiscounts>;

export const mapSearchDiscounts = ({
  value,
  otc_discount_uuid,
  valid_from,
  valid_until,
  ...deposit
}: OTCDiscountOutputDTOV1) => {
  const isPercent = deposit.discount_type === 'PERCENTAGE';
  const enhancedValue = isPercent ? percent(value, 3, true) : rialToToman(value);

  return {
    id: otc_discount_uuid,
    value: enhancedValue,
    valid_from: toDate(valid_from),
    valid_until: toDate(valid_until),
    ...deposit,
  };
};
