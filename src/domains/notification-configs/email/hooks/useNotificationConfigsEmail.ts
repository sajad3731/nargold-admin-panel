import { useGetEmailConfigApiV1AdminNotificationConfigsEmailEmailConfigUuidGet } from '@/api/generated/api';

import { notificationKeys } from '@/domains/notification-configs/notification-configs.keys';
import { mapNotificationConfigsEmail } from '@/domains/notification-configs/email/mappers/notification-configs-email.mapper';

export type OriginalQueryOptions = Parameters<
  typeof useGetEmailConfigApiV1AdminNotificationConfigsEmailEmailConfigUuidGet
>;

export const useNotificationConfigsEmail = (
  id?: string | null,
  options?: OriginalQueryOptions[1]
) =>
  useGetEmailConfigApiV1AdminNotificationConfigsEmailEmailConfigUuidGet(id ?? '', {
    query: {
      queryKey: notificationKeys.channel('email', id),
      ...options?.query,
      select: (data) => mapNotificationConfigsEmail(data),
      enabled: Boolean(id),
    },
  });
