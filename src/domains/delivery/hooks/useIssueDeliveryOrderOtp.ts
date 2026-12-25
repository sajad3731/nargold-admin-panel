import type { IssueDeliveryOrderOtpRestInputDTOV1 } from '@/api/generated/api';

import { useMutation } from '@tanstack/react-query';

import { issueDeliveryOrderOtpApiV1AdminDeliveryOrdersOrderUuidOtpPost } from '@/api/generated/api';

/**
 * Issue the OTP required before a REJECT or HANDOVER. Returns `{ nonce_code,
 * expires_in }`; the nonce is then paired with the user-entered code in the
 * follow-up action. No cache invalidation — issuing an OTP does not change the
 * order.
 */
export const useIssueDeliveryOrderOtp = () =>
  useMutation({
    mutationKey: ['issueDeliveryOrderOtp'],
    mutationFn: ({
      orderUuid,
      data,
    }: {
      orderUuid: string;
      data: IssueDeliveryOrderOtpRestInputDTOV1;
    }) => issueDeliveryOrderOtpApiV1AdminDeliveryOrdersOrderUuidOtpPost(orderUuid, data),
  });
