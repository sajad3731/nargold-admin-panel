import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { UpdateUniqueGiftCodeCampaignRestInputDTOV1 } from '@/api/generated/api';
import { updateUniqueGiftCodeCampaignApiV1AdminMarketingGiftCodeCampaignsUniqueCampaignUuidPatch } from '@/api/generated/api';

import { invalidateAfterCampaignChange } from './internal-invalidations';

interface UseUpdateUniqueGiftCodeCampaignVariables {
  campaignId: string;
  input: UpdateUniqueGiftCodeCampaignRestInputDTOV1;
}

export const useUpdateUniqueGiftCodeCampaign = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['updateUniqueGiftCodeCampaign'],
    mutationFn: ({ campaignId, input }: UseUpdateUniqueGiftCodeCampaignVariables) =>
      updateUniqueGiftCodeCampaignApiV1AdminMarketingGiftCodeCampaignsUniqueCampaignUuidPatch(
        campaignId,
        input
      ),
    onSuccess: () => invalidateAfterCampaignChange(queryClient),
  });
};
