import { useGetGiftCodeCampaignApiV1AdminMarketingGiftCodeCampaignsCampaignUuidGet } from '@/api/generated/api';

import { mapGiftCodeCampaignDetail } from '../mappers/gift-code-campaign-detail.mapper';

type OriginalQueryOptions = Parameters<
  typeof useGetGiftCodeCampaignApiV1AdminMarketingGiftCodeCampaignsCampaignUuidGet
>;

export const useGiftCodeCampaign = (campaignId?: string, options?: OriginalQueryOptions[1]) =>
  useGetGiftCodeCampaignApiV1AdminMarketingGiftCodeCampaignsCampaignUuidGet(campaignId || '', {
    query: {
      queryKey: ['gift-code-campaign', campaignId],
      ...options?.query,
      select: mapGiftCodeCampaignDetail,
      enabled: Boolean(campaignId),
    },
  });
