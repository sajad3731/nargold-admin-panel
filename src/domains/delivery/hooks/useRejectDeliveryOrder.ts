import type { RejectDeliveryOrderRestInputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { rejectDeliveryOrderApiV1AdminDeliveryOrdersOrderUuidRejectPost } from '@/api/generated/api';

import { invalidateAfterDeliveryOrderMutation } from './internal-invalidations';

/**
 * Reject a delivery order with a reason (and an optional note). No OTP: unlike
 * handover, `RejectDeliveryOrderRestInputDTOV1` carries no code — the OTP action
 * enum only covers HANDOVER.
 */
export const useRejectDeliveryOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['rejectDeliveryOrder'],
    mutationFn: ({
      orderUuid,
      data,
    }: {
      orderUuid: string;
      data: RejectDeliveryOrderRestInputDTOV1;
    }) => rejectDeliveryOrderApiV1AdminDeliveryOrdersOrderUuidRejectPost(orderUuid, data),
    onSuccess: () => invalidateAfterDeliveryOrderMutation(queryClient),
  });
};
