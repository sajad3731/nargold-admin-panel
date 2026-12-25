import type { UpdateVaultRestInputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateVaultApiV1AdminDeliveryVaultsVaultUuidPatch } from '@/api/generated/api';

import { invalidateAfterVaultMutation } from './internal-invalidations';

interface UpdateVaultInput {
  vaultUuid: string;
  data: UpdateVaultRestInputDTOV1;
}

/** Partially update a vault. Takes the vault uuid plus a patch body. */
export const useUpdateVault = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['updateVault'],
    mutationFn: ({ vaultUuid, data }: UpdateVaultInput) =>
      updateVaultApiV1AdminDeliveryVaultsVaultUuidPatch(vaultUuid, data),
    onSuccess: () => invalidateAfterVaultMutation(queryClient),
  });
};
