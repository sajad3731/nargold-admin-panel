import type { SearchUserReferralConfigsOutputDTOV1 } from '@/api/generated/api';
import type { ReferralBonusCurrency } from '@/domains/referral/mappers/referral-bonus';

import { useCallback } from 'react';

import { useSearchUserReferralConfigsApiV1AdminUsersUserUuidReferralConfigsGet } from '@/api/generated/api';

import { mapSearchUserReferralConfigs } from '@/domains/referral/mappers/search-user-referral-configs.mapper';

export type OriginalQueryOptions = Parameters<
  typeof useSearchUserReferralConfigsApiV1AdminUsersUserUuidReferralConfigsGet
>;

export const useSearchUserReferralConfigs = (
  id: string | undefined,
  params: OriginalQueryOptions[1],
  bonus?: ReferralBonusCurrency,
  options?: OriginalQueryOptions[2]
) => {
  const currency = bonus?.currency;
  const meta = bonus?.meta;

  const select = useCallback(
    ({ items, total }: SearchUserReferralConfigsOutputDTOV1) => ({
      items: items.map((item) =>
        mapSearchUserReferralConfigs(item, currency ? { currency, meta } : undefined)
      ),
      total,
    }),
    [currency, meta]
  );

  return useSearchUserReferralConfigsApiV1AdminUsersUserUuidReferralConfigsGet(id || '', params, {
    query: {
      ...options?.query,
      select,
      enabled: Boolean(id),
    },
  });
};
