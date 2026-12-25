import { useMutation, useQueryClient } from '@tanstack/react-query';

import { appendCampaignAudienceApiV1AdminMarketingCampaignsCampaignUuidAudiencePost } from '@/api/generated/api';

import { invalidateAfterCampaignChange } from './internal-invalidations';

interface UseAppendCampaignAudienceVariables {
  campaignId: string;
  /** CSV with `user_uuid` and/or `phone_number` columns. */
  audience_file: Blob;
}

export const useAppendCampaignAudience = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['appendCampaignAudience'],
    mutationFn: ({ campaignId, audience_file }: UseAppendCampaignAudienceVariables) =>
      appendCampaignAudienceApiV1AdminMarketingCampaignsCampaignUuidAudiencePost(campaignId, {
        audience_file,
      }),
    onSuccess: () => invalidateAfterCampaignChange(queryClient),
  });
};
