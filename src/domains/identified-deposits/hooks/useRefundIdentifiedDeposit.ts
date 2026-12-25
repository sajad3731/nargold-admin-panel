import type { RefundIdentifiedDepositRestInputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { refundIdentifiedDepositApiV1AdminFiatIdentifiedDepositsIdentifiedDepositUuidRefundPost } from '@/api/generated/api';

import { invalidateAfterIdentifiedDepositChange } from './internal-invalidations';

export type RefundIdentifiedDepositVariables = RefundIdentifiedDepositRestInputDTOV1 & {
  id: string;
};

/** Without an `amount` the backend refunds the whole deposit. */
export const useRefundIdentifiedDeposit = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['refundIdentifiedDeposit'],
    mutationFn: ({ id, ...body }: RefundIdentifiedDepositVariables) =>
      refundIdentifiedDepositApiV1AdminFiatIdentifiedDepositsIdentifiedDepositUuidRefundPost(
        id,
        body
      ),
    onSuccess: () => invalidateAfterIdentifiedDepositChange(queryClient),
  });
};
