import type { CurrencyMeta, CurrencyType } from '@/api/generated/api';

/**
 * The currency every referral bonus of one user is paid in. Only the summary
 * endpoint names it, so the referral and referral-config rows borrow it from
 * there; without it their `bonus_received` stays raw and the UI shows no figure.
 */
export interface ReferralBonusCurrency {
  currency: CurrencyType;
  meta?: CurrencyMeta | null;
}
