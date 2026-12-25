import type { ReferralConfigWithCountOutputDTOV1 } from '@/api/generated/api';
import type { ReferralBonusCurrency } from './referral-bonus';

import { formatAmountByCurrency, percent } from '@/utils/number';

// ----------------------------------------------------------------------------- //

export const mapSearchUserReferralConfigs = (
  config: ReferralConfigWithCountOutputDTOV1,
  bonus?: ReferralBonusCurrency
): ReferralConfigWithCountOutputDTOV1 => ({
  ...config,
  referer_bonus_percent: percent(config.referer_bonus_percent, undefined, true),
  referee_bonus_percent: percent(config.referee_bonus_percent, undefined, true),
  bonus_received: bonus
    ? formatAmountByCurrency(config.bonus_received, bonus.currency, bonus.meta)
    : config.bonus_received,
});
