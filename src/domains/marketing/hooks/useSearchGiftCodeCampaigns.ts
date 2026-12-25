import { useSearchGiftCodeCampaignsApiV1AdminMarketingGiftCodeCampaignsGet } from '@/api/generated/api';

import {
  mapGiftCodeCampaign,
  mapSearchGiftCodeCampaignsInput,
  type MappedSearchGiftCodeCampaignsInput,
} from '../mappers/search-gift-code-campaigns.mapper';

type OriginalQueryOptions = Parameters<
  typeof useSearchGiftCodeCampaignsApiV1AdminMarketingGiftCodeCampaignsGet
>;

export const useSearchGiftCodeCampaigns = (
  params?: MappedSearchGiftCodeCampaignsInput,
  options?: OriginalQueryOptions[1]
) =>
  useSearchGiftCodeCampaignsApiV1AdminMarketingGiftCodeCampaignsGet(
    params ? mapSearchGiftCodeCampaignsInput(params) : undefined,
    {
      query: {
        queryKey: ['gift-code-campaigns', params],
        ...options?.query,
        select: ({ items, ...rest }) => ({
          ...rest,
          rows: items?.map(mapGiftCodeCampaign) ?? [],
        }),
      },
    }
  );
