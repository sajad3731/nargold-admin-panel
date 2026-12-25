import type {
  SearchUserReferralsApiV1AdminUsersUserUuidReferralsGetParams,
  UserReferralItemOutputDTOV1,
} from '@/api/generated/api';
import type { ReferralBonusCurrency } from './referral-bonus';

import { formatAmountByCurrency, removePhoneCountryPrefix } from '@/utils/number';
import { tablePageCorrection } from '@/utils/table';

export type MappedSearchUserReferralsInput = Omit<
  SearchUserReferralsApiV1AdminUsersUserUuidReferralsGetParams,
  'page' | 'page_size'
> & {
  page?: number;
  rowsPerPage?: number;
};

export const mapSearchUserReferralsInput = ({
  page,
  rowsPerPage,
  ...params
}: MappedSearchUserReferralsInput): SearchUserReferralsApiV1AdminUsersUserUuidReferralsGetParams => ({
  ...params,
  page: tablePageCorrection(page),
  page_size: rowsPerPage,
});

// ----------------------------------------------------------------------------- //

export const mapSearchUserReferrals = (
  referee: UserReferralItemOutputDTOV1,
  bonus?: ReferralBonusCurrency
): UserReferralItemOutputDTOV1 => ({
  ...referee,
  referee_phone_number: removePhoneCountryPrefix(referee.referee_phone_number),
  bonus_received: bonus
    ? formatAmountByCurrency(referee.bonus_received, bonus.currency, bonus.meta)
    : referee.bonus_received,
});
