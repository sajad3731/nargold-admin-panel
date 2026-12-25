import type { Permission } from '@/auth/permissions.generated';
import type { GuardedTab } from '@/hooks/use-guarded-tabs';

import { PERM } from '@/auth/permissions.generated';

import { USER_TAB, userTabHref } from '../../constants';

/**
 * The «تراکنش‌ها» tab is up to three levels deep: the direction, then the
 * instrument — and, for the deposit side's rewards, which kind of credit is
 * being listed. Every level is spelled out here so the panels never re-declare
 * their own labels.
 *
 * Each level also names the endpoint it reads, so a role sees exactly the parts
 * of the tree it may fetch. The levels are declared innermost first: a level
 * that fetches nothing of its own takes the permissions of the one below it.
 */

/** Every endpoint reachable through a level — its parent needs one of them. */
const permsOf = (entries: readonly GuardedTab[]): Permission[] =>
  entries.flatMap((entry) => entry.anyOf ?? (entry.perm ? [entry.perm] : []));

// ----------------------------------------------------------------------

/**
 * Every level keeps its selection in the URL, next to the user page's own
 * `?tab=`, so a reload or a shared link lands on the exact table — e.g.
 * `?tab=TRANSACTIONS&tx=DEPOSIT&tx_sub=REWARDS&tx_nested=GIFT_CODES`.
 *
 * Each key lists the ones below it: a level that changes clears its children,
 * so a sub-tab picked on one side is never read back on the other.
 */
export const TRANSACTIONS_PARAM = {
  DIRECTION: 'tx',
  SEGMENT: 'tx_sub',
  REWARD: 'tx_nested',
} as const;

export const TRANSACTIONS_PARAM_DEPENDENTS = {
  [TRANSACTIONS_PARAM.DIRECTION]: [TRANSACTIONS_PARAM.SEGMENT, TRANSACTIONS_PARAM.REWARD],
  [TRANSACTIONS_PARAM.SEGMENT]: [TRANSACTIONS_PARAM.REWARD],
} as const;

/** Every transactions key — the user page drops them when it leaves the tab. */
export const TRANSACTIONS_PARAM_KEYS = Object.values(TRANSACTIONS_PARAM);

// ----------------------------------------------------------------------

/**
 * «جوایز و انتقال داخلی» — everything credited to the user by another account
 * rather than paid in from outside.
 */
export const DEPOSIT_REWARDS = [
  {
    value: 'INTERNAL_TRANSFER',
    label: 'transactions.internal-transfer',
    perm: PERM.searchInternalTransfersApiV1AdminLedgerInternalTransfersGet,
  },
  {
    value: 'CAMPAIGN_PAYOUTS',
    label: 'transactions.campaign-payouts',
    perm: PERM.searchUserPayoutsApiV1AdminReportUsersUserUuidPayoutsGet,
  },
  {
    value: 'GIFT_CODES',
    label: 'transactions.gift-codes',
    perm: PERM.searchUserGiftCodePayoutsApiV1AdminMarketingUsersUserUuidGiftCodePayoutsGet,
  },
] as const satisfies readonly GuardedTab[];

export type DepositReward = (typeof DEPOSIT_REWARDS)[number]['value'];

export const DEPOSIT_SEGMENTS = [
  {
    value: 'TOMAN',
    label: 'toman-deposit',
    perm: PERM.searchFiatDepositsApiV1AdminFiatDepositsGet,
  },
  { value: 'REWARDS', label: 'transactions.rewards', anyOf: permsOf(DEPOSIT_REWARDS) },
] as const satisfies readonly GuardedTab[];

export type DepositSegment = (typeof DEPOSIT_SEGMENTS)[number]['value'];

// ----------------------------------------------------------------------

export const WITHDRAWAL_SEGMENTS = [
  {
    value: 'TOMAN',
    label: 'toman-withdrawal',
    perm: PERM.searchFiatWithdrawalsApiV1AdminFiatWithdrawalsGet,
  },
  {
    value: 'INTERNAL_TRANSFER',
    label: 'transactions.internal-transfer',
    perm: PERM.searchInternalTransfersApiV1AdminLedgerInternalTransfersGet,
  },
] as const satisfies readonly GuardedTab[];

export type WithdrawalSegment = (typeof WITHDRAWAL_SEGMENTS)[number]['value'];

// ----------------------------------------------------------------------

export const TRANSACTION_DIRECTIONS = [
  { value: 'DEPOSIT', label: 'transactions.deposit', anyOf: permsOf(DEPOSIT_SEGMENTS) },
  { value: 'WITHDRAWAL', label: 'transactions.withdrawal', anyOf: permsOf(WITHDRAWAL_SEGMENTS) },
] as const satisfies readonly GuardedTab[];

export type TransactionDirection = (typeof TRANSACTION_DIRECTIONS)[number]['value'];

/** What the «تراکنش‌ها» tab as a whole can reach — the user page guards it with this. */
export const TRANSACTIONS_PERMS = permsOf(TRANSACTION_DIRECTIONS);

// ----------------------------------------------------------------------

/**
 * Which table of the tab a link means. The levels are named rather than free
 * strings, so the deposit side's rewards cannot be asked for without saying
 * which kind of credit, and the withdrawal side cannot be asked for one at all.
 */
export type TransactionsTarget =
  | { direction: 'DEPOSIT'; segment: 'REWARDS'; reward: DepositReward }
  | { direction: 'DEPOSIT'; segment?: Exclude<DepositSegment, 'REWARDS'> }
  | { direction: 'WITHDRAWAL'; segment?: WithdrawalSegment };

/**
 * Deep link into one table of «تراکنش‌ها» — the way in from outside the user
 * page. A level left out opens on its own default, and one the role may not
 * read falls back the same way a typed-in URL does.
 *
 * @example
 * router.push(
 *   transactionsTabHref(row.user_uuid, {
 *     direction: 'DEPOSIT',
 *     segment: 'REWARDS',
 *     reward: 'CAMPAIGN_PAYOUTS',
 *   })
 * );
 */
export const transactionsTabHref = (id: string, target: TransactionsTarget): string =>
  userTabHref(id, USER_TAB.TRANSACTIONS, {
    [TRANSACTIONS_PARAM.DIRECTION]: target.direction,
    ...(target.segment && { [TRANSACTIONS_PARAM.SEGMENT]: target.segment }),
    ...('reward' in target && { [TRANSACTIONS_PARAM.REWARD]: target.reward }),
  });
