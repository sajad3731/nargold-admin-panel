import type { BodyCreateVaultApiV1AdminDeliveryVaultsPost } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createVaultApiV1AdminDeliveryVaultsPost } from '@/api/generated/api';

import { invalidateAfterVaultMutation } from './internal-invalidations';

/**
 * Create a vault. The endpoint is multipart/form-data (it carries the logo), so
 * the body is the generated `Body…` type rather than a JSON DTO; the generated
 * client builds the FormData. Returns the vault detail.
 */
export const useCreateVault = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['createVault'],
    mutationFn: (data: BodyCreateVaultApiV1AdminDeliveryVaultsPost) =>
      createVaultApiV1AdminDeliveryVaultsPost(data),
    onSuccess: () => invalidateAfterVaultMutation(queryClient),
  });
};
