import type { SearchGiftCodesApiV1AdminMarketingGiftCodeCampaignsCampaignUuidCodesGetParams } from '@/api/generated/api';

import { useSearchGiftCodesApiV1AdminMarketingGiftCodeCampaignsCampaignUuidCodesGet } from '@/api/generated/api';

import { mapGiftCode, mapSearchGiftCodesInput } from '../mappers/search-gift-codes.mapper';

type OriginalQueryOptions = Parameters<
  typeof useSearchGiftCodesApiV1AdminMarketingGiftCodeCampaignsCampaignUuidCodesGet
>;

export const useSearchGiftCodes = (
  campaignId?: string,
  params?: SearchGiftCodesApiV1AdminMarketingGiftCodeCampaignsCampaignUuidCodesGetParams,
  options?: OriginalQueryOptions[2]
) =>
  useSearchGiftCodesApiV1AdminMarketingGiftCodeCampaignsCampaignUuidCodesGet(
    campaignId || '',
    params ? mapSearchGiftCodesInput(params) : undefined,
    {
      query: {
        queryKey: ['gift-codes', campaignId, params],
        ...options?.query,
        select: ({ items, ...rest }) => ({
          ...rest,
          rows: items?.map(mapGiftCode) ?? [],
        }),
        enabled: Boolean(campaignId),
      },
    }
  );
