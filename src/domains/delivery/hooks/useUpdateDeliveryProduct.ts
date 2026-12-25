import type { UpdateProductRestInputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateProductApiV1AdminDeliveryProductsPhysicalProductUuidPatch } from '@/api/generated/api';

import { invalidateAfterDeliveryProductMutation } from './internal-invalidations';

interface UpdateDeliveryProductInput {
  physicalProductUuid: string;
  data: UpdateProductRestInputDTOV1;
}

/** Partially update a physical product. Takes the product uuid plus a patch body. */
export const useUpdateDeliveryProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['updateDeliveryProduct'],
    mutationFn: ({ physicalProductUuid, data }: UpdateDeliveryProductInput) =>
      updateProductApiV1AdminDeliveryProductsPhysicalProductUuidPatch(physicalProductUuid, data),
    onSuccess: () => invalidateAfterDeliveryProductMutation(queryClient),
  });
};
