import type { GetUserReferralSummaryOutputDTOV1 } from '@/api/generated/api';

import { formatAmountByCurrency, removePhoneCountryPrefix } from '@/utils/number';

// ----------------------------------------------------------------------------- //

export const mapUserReferralSummary = (
  summary: GetUserReferralSummaryOutputDTOV1
): GetUserReferralSummaryOutputDTOV1 => ({
  ...summary,
  total_bonus_received: formatAmountByCurrency(
    summary.total_bonus_received,
    summary.bonus_currency_type,
    summary.bonus_currency_meta
  ),
  referrer: summary.referrer && {
    ...summary.referrer,
    phone_number: removePhoneCountryPrefix(summary.referrer.phone_number),
  },
});
