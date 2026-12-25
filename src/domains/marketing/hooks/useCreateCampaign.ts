import type { BodyCreateCampaignApiV1AdminMarketingCampaignsPost } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createCampaignApiV1AdminMarketingCampaignsPost } from '@/api/generated/api';

import { mapCreateCampaignInput } from '../mappers/create-campaign.mapper';
import { invalidateAfterCampaignChange } from './internal-invalidations';

export const useCreateCampaign = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['createCampaign'],
    mutationFn: (input: BodyCreateCampaignApiV1AdminMarketingCampaignsPost) =>
      createCampaignApiV1AdminMarketingCampaignsPost(mapCreateCampaignInput(input)),
    onSuccess: () => invalidateAfterCampaignChange(queryClient),
  });
};
