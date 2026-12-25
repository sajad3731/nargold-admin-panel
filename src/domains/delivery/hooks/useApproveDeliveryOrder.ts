import { useMutation, useQueryClient } from '@tanstack/react-query';

import { approveDeliveryOrderApiV1AdminDeliveryOrdersOrderUuidApprovePost } from '@/api/generated/api';

import { invalidateAfterDeliveryOrderMutation } from './internal-invalidations';

/** Approve a SUBMITTED delivery order. Takes no body — only the order uuid. */
export const useApproveDeliveryOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['approveDeliveryOrder'],
    mutationFn: (orderUuid: string) =>
      approveDeliveryOrderApiV1AdminDeliveryOrdersOrderUuidApprovePost(orderUuid),
    onSuccess: () => invalidateAfterDeliveryOrderMutation(queryClient),
  });
};
