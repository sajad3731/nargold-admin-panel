import type { IssueVaultTransferOtpRestInputDTOV1 } from '@/api/generated/api';

import { useMutation } from '@tanstack/react-query';

import { issueVaultTransferOtpApiV1AdminDeliveryTransfersTransferUuidOtpPost } from '@/api/generated/api';

/**
 * Issue the OTP required before a transfer is received. Returns `{ nonce_code,
 * expires_in }`; the nonce is then paired with the user-entered code in
 * `useReceiveVaultTransfer`. No cache invalidation — issuing an OTP does not
 * change the transfer.
 */
export const useIssueVaultTransferOtp = () =>
  useMutation({
    mutationKey: ['issueVaultTransferOtp'],
    mutationFn: ({
      transferUuid,
      data,
    }: {
      transferUuid: string;
      data?: IssueVaultTransferOtpRestInputDTOV1;
    }) => issueVaultTransferOtpApiV1AdminDeliveryTransfersTransferUuidOtpPost(transferUuid, data),
  });
