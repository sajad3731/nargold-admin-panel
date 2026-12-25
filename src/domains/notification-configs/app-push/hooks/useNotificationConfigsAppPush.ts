import { useGetAppPushConfigApiV1AdminNotificationConfigsAppPushAppPushConfigUuidGet } from '@/api/generated/api';

import { notificationKeys } from '@/domains/notification-configs/notification-configs.keys';
import { mapNotificationConfigsAppPush } from '@/domains/notification-configs/app-push/mappers/notification-configs-app-push.mapper';

export type OriginalQueryOptions = Parameters<
  typeof useGetAppPushConfigApiV1AdminNotificationConfigsAppPushAppPushConfigUuidGet
>;

export const useNotificationConfigsAppPush = (
  id?: string | null,
  options?: OriginalQueryOptions[1]
) =>
  useGetAppPushConfigApiV1AdminNotificationConfigsAppPushAppPushConfigUuidGet(id ?? '', {
    query: {
      queryKey: notificationKeys.channel('appPush', id),
      ...options?.query,
      select: (data) => mapNotificationConfigsAppPush(data),
      enabled: Boolean(id),
    },
  });
