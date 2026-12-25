import { useSearchUsersApiV1AdminUsersGet } from '@/api/generated/api';

import { userKeys } from '@/domains/user/user.keys';
import {
  mapSearchUsers,
  mapSearchUsersInput,
  type MappedSearchUsersInput,
} from '@/domains/user/mappers/search-users.mapper';

type OriginalQueryOptions = Parameters<typeof useSearchUsersApiV1AdminUsersGet>;

export const useSearchUsers = (
  params?: MappedSearchUsersInput,
  options?: OriginalQueryOptions[1]
) =>
  useSearchUsersApiV1AdminUsersGet(params ? mapSearchUsersInput(params) : undefined, {
    query: {
      queryKey: userKeys.list(params),
      ...options?.query,
      select: ({ items, total }) => ({
        rows: items?.map(mapSearchUsers) ?? [],
        total,
      }),
    },
  });
