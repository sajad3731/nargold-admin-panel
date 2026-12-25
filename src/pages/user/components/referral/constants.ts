import type { ReferralLevelType } from '@/api/generated/api';

import { PERM } from '@/auth/permissions.generated';

/** The numeral each referral level reads as on screen («سطح ۳»). */
export const REFERRAL_LEVEL_NUMBER: Record<ReferralLevelType, number> = {
  ONE: 1,
  TWO: 2,
  THREE: 3,
  FOUR: 4,
  FIVE: 5,
};

/** «افراد دعوت شده» filter: the invitee's KYC state, sent as `is_authed`. */
export const INVITEES_FILTER = {
  ALL: 'ALL',
  AUTHED: 'AUTHED',
  NOT_AUTHED: 'NOT_AUTHED',
} as const;

export type InviteesFilterValue = (typeof INVITEES_FILTER)[keyof typeof INVITEES_FILTER];

export const INVITEES_FILTER_IS_AUTHED: Record<InviteesFilterValue, boolean | undefined> = {
  ALL: undefined,
  AUTHED: true,
  NOT_AUTHED: false,
};

// ----------------------------------------------------------------------

export const REFERRAL_SUMMARY_PERM =
  PERM.getUserReferralSummaryApiV1AdminUsersUserUuidReferralSummaryGet;
export const REFERRAL_INVITEES_PERM = PERM.searchUserReferralsApiV1AdminUsersUserUuidReferralsGet;
export const REFERRAL_CONFIGS_PERM =
  PERM.searchUserReferralConfigsApiV1AdminUsersUserUuidReferralConfigsGet;

/** The tab stays while any of its three sections can load. */
export const REFERRAL_TAB_PERMS = [
  REFERRAL_SUMMARY_PERM,
  REFERRAL_INVITEES_PERM,
  REFERRAL_CONFIGS_PERM,
];
