import { useMutation, useQueryClient } from '@tanstack/react-query';

import { unassignDeliveryOrderPiecesApiV1AdminDeliveryOrdersOrderUuidUnassignPost } from '@/api/generated/api';

import { invalidateAfterDeliveryOrderMutation } from './internal-invalidations';

/**
 * Detach every piece assigned to an order. The endpoint takes no body — it is
 * all-or-nothing, so replacing a single serial means unassigning the order and
 * assigning the full list again.
 */
export const useUnassignDeliveryOrderPieces = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['unassignDeliveryOrderPieces'],
    mutationFn: ({ orderUuid }: { orderUuid: string }) =>
      unassignDeliveryOrderPiecesApiV1AdminDeliveryOrdersOrderUuidUnassignPost(orderUuid),
    onSuccess: () => invalidateAfterDeliveryOrderMutation(queryClient),
  });
};
