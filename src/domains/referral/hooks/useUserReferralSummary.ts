import { useGetUserReferralSummaryApiV1AdminUsersUserUuidReferralSummaryGet } from '@/api/generated/api';

import { mapUserReferralSummary } from '@/domains/referral/mappers/user-referral-summary.mapper';

export type OriginalQueryOptions = Parameters<
  typeof useGetUserReferralSummaryApiV1AdminUsersUserUuidReferralSummaryGet
>;

export const useUserReferralSummary = (
  id: string | undefined,
  params?: OriginalQueryOptions[1],
  options?: OriginalQueryOptions[2]
) =>
  useGetUserReferralSummaryApiV1AdminUsersUserUuidReferralSummaryGet(id || '', params, {
    query: {
      ...options?.query,
      select: mapUserReferralSummary,
      enabled: Boolean(id) && (options?.query?.enabled ?? true),
    },
  });
