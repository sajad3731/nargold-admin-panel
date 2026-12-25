import { useGetCampaignApiV1AdminMarketingCampaignsCampaignUuidGet } from '@/api/generated/api';

import { mapCampaignDetail } from '../mappers/campaign-detail.mapper';

type OriginalQueryOptions = Parameters<
  typeof useGetCampaignApiV1AdminMarketingCampaignsCampaignUuidGet
>;

export const useCampaign = (campaignId?: string, options?: OriginalQueryOptions[1]) =>
  useGetCampaignApiV1AdminMarketingCampaignsCampaignUuidGet(campaignId || '', {
    query: {
      queryKey: ['campaign', campaignId],
      ...options?.query,
      select: mapCampaignDetail,
      enabled: Boolean(campaignId),
    },
  });
