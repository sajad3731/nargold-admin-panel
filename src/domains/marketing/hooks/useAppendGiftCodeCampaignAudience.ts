import { useMutation, useQueryClient } from '@tanstack/react-query';

import { appendGiftCodeCampaignAudienceApiV1AdminMarketingGiftCodeCampaignsCampaignUuidAudiencePost } from '@/api/generated/api';

import { invalidateAfterCampaignChange } from './internal-invalidations';

interface UseAppendGiftCodeCampaignAudienceVariables {
  campaignId: string;
  /** CSV with `user_uuid` and/or `phone_number` columns. */
  audience_file: Blob;
}

export const useAppendGiftCodeCampaignAudience = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['appendGiftCodeCampaignAudience'],
    mutationFn: ({ campaignId, audience_file }: UseAppendGiftCodeCampaignAudienceVariables) =>
      appendGiftCodeCampaignAudienceApiV1AdminMarketingGiftCodeCampaignsCampaignUuidAudiencePost(
        campaignId,
        { audience_file }
      ),
    onSuccess: () => invalidateAfterCampaignChange(queryClient),
  });
};
