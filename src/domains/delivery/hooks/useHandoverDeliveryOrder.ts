import type { HandoverDeliveryOrderRestInputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { handoverDeliveryOrderApiV1AdminDeliveryOrdersOrderUuidHandoverPost } from '@/api/generated/api';

import { invalidateAfterDeliveryOrderMutation } from './internal-invalidations';

/**
 * Hand an order over to the customer. Requires the OTP `nonce_code` (from
 * `useIssueDeliveryOrderOtp`) plus the user-entered `otp_code`.
 */
export const useHandoverDeliveryOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['handoverDeliveryOrder'],
    mutationFn: ({
      orderUuid,
      data,
    }: {
      orderUuid: string;
      data: HandoverDeliveryOrderRestInputDTOV1;
    }) => handoverDeliveryOrderApiV1AdminDeliveryOrdersOrderUuidHandoverPost(orderUuid, data),
    onSuccess: () => invalidateAfterDeliveryOrderMutation(queryClient),
  });
};
