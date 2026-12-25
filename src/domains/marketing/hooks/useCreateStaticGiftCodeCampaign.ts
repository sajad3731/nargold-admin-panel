import type { BodyCreateStaticGiftCodeCampaignApiV1AdminMarketingGiftCodeCampaignsStaticPost } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createStaticGiftCodeCampaignApiV1AdminMarketingGiftCodeCampaignsStaticPost } from '@/api/generated/api';

import { mapCreateStaticGiftCodeCampaignInput } from '../mappers/create-gift-code-campaign.mapper';
import { invalidateAfterCampaignChange } from './internal-invalidations';

export const useCreateStaticGiftCodeCampaign = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['createStaticGiftCodeCampaign'],
    mutationFn: (
      input: BodyCreateStaticGiftCodeCampaignApiV1AdminMarketingGiftCodeCampaignsStaticPost
    ) =>
      createStaticGiftCodeCampaignApiV1AdminMarketingGiftCodeCampaignsStaticPost(
        mapCreateStaticGiftCodeCampaignInput(input)
      ),
    onSuccess: () => invalidateAfterCampaignChange(queryClient),
  });
};
