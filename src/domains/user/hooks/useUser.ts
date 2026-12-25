import { useGetUserApiV1AdminUsersUserUuidGet } from '@/api/generated/api';

import { userKeys } from '@/domains/user/user.keys';
import { mapUser } from '@/domains/user/mappers/user.mapper';

export const useUser = (userUuid?: string | null) =>
  useGetUserApiV1AdminUsersUserUuidGet(userUuid ?? '', {
    query: {
      enabled: Boolean(userUuid),
      queryKey: userKeys.detail(userUuid),
      select: mapUser,
    },
  });
