import { useSearchCampaignsApiV1AdminMarketingCampaignsGet } from '@/api/generated/api';

import {
  mapCampaign,
  mapSearchCampaignsInput,
  type MappedSearchCampaignsInput,
} from '../mappers/search-campaigns.mapper';

type OriginalQueryOptions = Parameters<typeof useSearchCampaignsApiV1AdminMarketingCampaignsGet>;

/**
 * Every campaign shell, gift-code ones included — pass `campaign_types` to ask
 * for one kind, the way the referral list does.
 */
export const useSearchCampaigns = (
  params?: MappedSearchCampaignsInput,
  options?: OriginalQueryOptions[1]
) =>
  useSearchCampaignsApiV1AdminMarketingCampaignsGet(
    params ? mapSearchCampaignsInput(params) : undefined,
    {
      query: {
        queryKey: ['campaigns', params],
        ...options?.query,
        select: ({ items, ...rest }) => ({
          ...rest,
          rows: items?.map(mapCampaign) ?? [],
        }),
      },
    }
  );
