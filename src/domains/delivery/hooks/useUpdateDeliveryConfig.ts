import type { ReplaceDeliveryConfigRestInputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { replaceDeliveryConfigApiV1AdminDeliveryConfigPatch } from '@/api/generated/api';

import { invalidateAfterDeliveryConfigMutation } from './internal-invalidations';

/**
 * Update the delivery config. This is a PATCH: every field is optional and an
 * omitted key is left untouched, so build the body with
 * `mapUpdateDeliveryConfigInput` from the fields the user actually edited.
 * Returns the saved config.
 */
export const useUpdateDeliveryConfig = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['updateDeliveryConfig'],
    mutationFn: (data: ReplaceDeliveryConfigRestInputDTOV1) =>
      replaceDeliveryConfigApiV1AdminDeliveryConfigPatch(data),
    onSuccess: () => invalidateAfterDeliveryConfigMutation(queryClient),
  });
};
