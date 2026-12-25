import { useMutation, useQueryClient } from '@tanstack/react-query';

import { deleteOtcDiscountApiV1AdminOtcDiscountsOtcDiscountUuidDelete } from '@/api/generated/api';

export const useDeleteDiscount = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['deleteOtcDiscount'],
    mutationFn: (uuid: string) =>
      deleteOtcDiscountApiV1AdminOtcDiscountsOtcDiscountUuidDelete(uuid),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['discounts'] });
    },
  });
};
