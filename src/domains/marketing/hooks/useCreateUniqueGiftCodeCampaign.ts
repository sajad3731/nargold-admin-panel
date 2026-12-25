import type { CreateUniqueGiftCodeCampaignRestInputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createUniqueGiftCodeCampaignApiV1AdminMarketingGiftCodeCampaignsUniquePost } from '@/api/generated/api';

import { invalidateAfterCampaignChange } from './internal-invalidations';
import { mapCreateUniqueGiftCodeCampaignInput } from '../mappers/create-gift-code-campaign.mapper';

export const useCreateUniqueGiftCodeCampaign = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['createUniqueGiftCodeCampaign'],
    mutationFn: (input: CreateUniqueGiftCodeCampaignRestInputDTOV1) =>
      createUniqueGiftCodeCampaignApiV1AdminMarketingGiftCodeCampaignsUniquePost(
        mapCreateUniqueGiftCodeCampaignInput(input)
      ),
    onSuccess: () => invalidateAfterCampaignChange(queryClient),
  });
};
