import { useSearchUserPayoutsApiV1AdminReportUsersUserUuidPayoutsGet } from '@/api/generated/api';

import {
  mapSearchUserPayoutsInput,
  mapUserPayout,
  type MappedSearchUserPayoutsInput,
} from '../mappers/search-user-payouts.mapper';

type OriginalQueryOptions = Parameters<
  typeof useSearchUserPayoutsApiV1AdminReportUsersUserUuidPayoutsGet
>;

/** The campaign payouts of one user — the beneficiary's side of every campaign. */
export const useSearchUserPayouts = (
  userId?: string,
  params?: MappedSearchUserPayoutsInput,
  options?: OriginalQueryOptions[2]
) =>
  useSearchUserPayoutsApiV1AdminReportUsersUserUuidPayoutsGet(
    userId || '',
    params ? mapSearchUserPayoutsInput(params) : undefined,
    {
      query: {
        queryKey: ['user-campaign-payouts', userId, params],
        ...options?.query,
        select: ({ items, ...data }) => ({
          ...data,
          rows: items?.map(mapUserPayout) ?? [],
        }),
        enabled: Boolean(userId),
      },
    }
  );
