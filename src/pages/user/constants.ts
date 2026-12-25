import { paths } from '@/routes/paths';

/**
 * The tabs of the user details page, spelled out here rather than inline in the
 * page, because the selected one lives in the URL (`?tab=…`): the values are
 * part of the address now, so everything that links *into* a tab names it from
 * this map instead of retyping the string.
 */
export const USER_TAB = {
  GENERAL_INFO: 'GENERAL_INFO',
  TRADES: 'TRADES',
  TRANSACTIONS: 'TRANSACTIONS',
  WALLET: 'WALLET',
  REFERRALS: 'REFERRALS',
  BANK_ACCOUNTS: 'BANK_ACCOUNTS',
  ACTIVITIES: 'ACTIVITIES',
} as const;

export type UserTab = (typeof USER_TAB)[keyof typeof USER_TAB];

/** Where the page opens when the URL names no tab — guarded like any other. */
export const DEFAULT_USER_TAB: UserTab = USER_TAB.GENERAL_INFO;

// ----------------------------------------------------------------------

/**
 * Deep link to one tab of one user — the way in from outside the page.
 *
 * A tab whose own panels nest further strips passes their keys as `params`, so
 * the link names the exact table rather than the tab it sits in; each strip
 * owns its keys, so the caller takes them from that strip's constants.
 *
 * @example
 * router.push(userTabHref(user.id, USER_TAB.WALLET));
 */
export const userTabHref = (
  id: string,
  tab: UserTab,
  params?: Readonly<Record<string, string>>
): string => {
  const query = new URLSearchParams({ tab, ...params });

  return `${paths.users.details.replace(':id', id)}?${query.toString()}`;
};
