import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateStaticGiftCodeCampaignApiV1AdminMarketingGiftCodeCampaignsStaticCampaignUuidPatch } from '@/api/generated/api';

import { invalidateAfterCampaignChange } from './internal-invalidations';
import {
  mapUpdateStaticGiftCodeCampaignInput,
  type MappedUpdateStaticGiftCodeCampaignInput,
} from '../mappers/update-static-gift-code-campaign.mapper';

interface UseUpdateStaticGiftCodeCampaignVariables {
  campaignId: string;
  input: MappedUpdateStaticGiftCodeCampaignInput;
}

export const useUpdateStaticGiftCodeCampaign = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['updateStaticGiftCodeCampaign'],
    mutationFn: ({ campaignId, input }: UseUpdateStaticGiftCodeCampaignVariables) =>
      updateStaticGiftCodeCampaignApiV1AdminMarketingGiftCodeCampaignsStaticCampaignUuidPatch(
        campaignId,
        mapUpdateStaticGiftCodeCampaignInput(input)
      ),
    onSuccess: () => invalidateAfterCampaignChange(queryClient),
  });
};
