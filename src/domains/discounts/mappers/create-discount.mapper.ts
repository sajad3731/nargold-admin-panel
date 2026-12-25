import type {
  BodyCreateOtcDiscountApiV1AdminOtcDiscountsPost,
  OTCDiscountOutputDTOV1,
} from '@/api/generated/api';
import { toDate, toIso } from '@/utils/date';

import { percent, rialToToman, tomanToRial } from '@/utils/number';

// ----------------------------------------------------------------------------- //

// Form → API: PERCENTAGE values are entered as a percent and stored as a fraction.
export const mapCreateDiscountInput = ({
  value,
  valid_from,
  valid_until,
  ...rest
}: BodyCreateOtcDiscountApiV1AdminOtcDiscountsPost): BodyCreateOtcDiscountApiV1AdminOtcDiscountsPost => {
  const isPercent = rest.discount_type === 'PERCENTAGE';
  const enhancedValue = isPercent ? percent(value) : tomanToRial(value);

  return {
    ...rest,
    value: enhancedValue,
    valid_from: toIso(valid_from),
    valid_until: toIso(valid_until),
  };
};

// ----------------------------------------------------------------------------- //

export type MappedCreateDiscount = ReturnType<typeof mapCreateDiscount>;

// API → Form: undo the fraction conversion so the percent is shown back to the user.
// Accepts the mapped row (which drops `otc_discount_uuid` in favour of `id`) too.
export const mapCreateDiscount = ({
  value,
  otc_discount_uuid,
  valid_from,
  valid_until,
  ...discount
}: OTCDiscountOutputDTOV1) => {
  const isPercent = discount.discount_type === 'PERCENTAGE';
  const enhancedValue = isPercent ? percent(value, 3, true) : rialToToman(value);

  return {
    value: enhancedValue,
    id: otc_discount_uuid,
    valid_from: toDate(valid_from),
    valid_until: toDate(valid_until),
    ...discount,
  };
};
