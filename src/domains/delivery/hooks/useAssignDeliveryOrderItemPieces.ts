import type { AssignDeliveryOrderItemRestInputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { assignDeliveryOrderItemPiecesApiV1AdminDeliveryOrdersOrderUuidAssignPost } from '@/api/generated/api';

import { invalidateAfterDeliveryOrderMutation } from './internal-invalidations';

/**
 * Assign physical pieces to an order by serial number. Scoped to the order
 * only — the endpoint takes no item uuid and resolves the target items from the
 * serials themselves.
 */
export const useAssignDeliveryOrderItemPieces = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['assignDeliveryOrderItemPieces'],
    mutationFn: ({
      orderUuid,
      data,
    }: {
      orderUuid: string;
      data: AssignDeliveryOrderItemRestInputDTOV1;
    }) => assignDeliveryOrderItemPiecesApiV1AdminDeliveryOrdersOrderUuidAssignPost(orderUuid, data),
    onSuccess: () => invalidateAfterDeliveryOrderMutation(queryClient),
  });
};
