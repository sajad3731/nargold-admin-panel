import type { SearchUserReferralsOutputDTOV1 } from '@/api/generated/api';
import type { ReferralBonusCurrency } from '@/domains/referral/mappers/referral-bonus';

import { useCallback } from 'react';

import { useSearchUserReferralsApiV1AdminUsersUserUuidReferralsGet } from '@/api/generated/api';

import {
  mapSearchUserReferrals,
  mapSearchUserReferralsInput,
  type MappedSearchUserReferralsInput,
} from '@/domains/referral/mappers/search-user-referrals.mapper';

export type OriginalQueryOptions = Parameters<
  typeof useSearchUserReferralsApiV1AdminUsersUserUuidReferralsGet
>;

export const useUserReferrals = (
  id?: OriginalQueryOptions[0],
  params?: MappedSearchUserReferralsInput,
  bonus?: ReferralBonusCurrency,
  options?: OriginalQueryOptions[2]
) => {
  const currency = bonus?.currency;
  const meta = bonus?.meta;

  const select = useCallback(
    ({ items, ...data }: SearchUserReferralsOutputDTOV1) => ({
      ...data,
      items: items.map((item) =>
        mapSearchUserReferrals(item, currency ? { currency, meta } : undefined)
      ),
    }),
    [currency, meta]
  );

  return useSearchUserReferralsApiV1AdminUsersUserUuidReferralsGet(
    id || '',
    params ? mapSearchUserReferralsInput(params) : undefined,
    {
      query: {
        ...options?.query,
        select,
        enabled: !!id,
      },
    }
  );
};
