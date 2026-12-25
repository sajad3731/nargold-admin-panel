import type { CancelDeliveryOrderRestInputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { cancelDeliveryOrderApiV1AdminDeliveryOrdersOrderUuidCancelPost } from '@/api/generated/api';

import { invalidateAfterDeliveryOrderMutation } from './internal-invalidations';

/** Cancel a delivery order with a reason. No OTP required. */
export const useCancelDeliveryOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['cancelDeliveryOrder'],
    mutationFn: ({
      orderUuid,
      data,
    }: {
      orderUuid: string;
      data: CancelDeliveryOrderRestInputDTOV1;
    }) => cancelDeliveryOrderApiV1AdminDeliveryOrdersOrderUuidCancelPost(orderUuid, data),
    onSuccess: () => invalidateAfterDeliveryOrderMutation(queryClient),
  });
};
