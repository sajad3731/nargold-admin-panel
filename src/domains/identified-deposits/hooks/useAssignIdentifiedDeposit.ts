import type { AssignIdentifiedDepositRestInputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { assignIdentifiedDepositApiV1AdminFiatIdentifiedDepositsIdentifiedDepositUuidAssignPatch } from '@/api/generated/api';

import { invalidateAfterIdentifiedDepositChange } from './internal-invalidations';

export type AssignIdentifiedDepositVariables = AssignIdentifiedDepositRestInputDTOV1 & {
  id: string;
};

export const useAssignIdentifiedDeposit = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['assignIdentifiedDeposit'],
    mutationFn: ({ id, ...body }: AssignIdentifiedDepositVariables) =>
      assignIdentifiedDepositApiV1AdminFiatIdentifiedDepositsIdentifiedDepositUuidAssignPatch(
        id,
        body
      ),
    onSuccess: () => invalidateAfterIdentifiedDepositChange(queryClient),
  });
};
