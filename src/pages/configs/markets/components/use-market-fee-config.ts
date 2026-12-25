import type { CurrencyType } from '@/api/generated/api';

import { useCurrencies } from '@/domains/currencies/hooks/useCurrencies';
import { useCreateFeeConfigs } from '@/domains/configs/fee-configs/hooks/useCreateFeeConfigs';
import { useSearchFeeConfigs } from '@/domains/configs/fee-configs/hooks/useSearchFeeConfigs';
import { useUpdateFeeConfigs } from '@/domains/configs/fee-configs/hooks/useUpdateFeeConfigs';

export interface SaveMarketFeeConfigInput {
  buy_fee_rate: string;
  sell_fee_rate: string;
  minimum_buy_fee_amount: string;
  minimum_sell_fee_amount: string;
}

/**
 * Fee configs are keyed by the base/quote currency pair (one per pair), so the
 * market's currencies are enough to look up the existing config. The lookup
 * doubles as the create-vs-update decision on submit: update when a config
 * already exists for the pair, otherwise create one.
 */
export const useMarketFeeConfig = (
  baseCurrency?: CurrencyType | null,
  quoteCurrency?: CurrencyType | null
) => {
  const enabled = Boolean(baseCurrency && quoteCurrency);

  const { data, isFetching } = useSearchFeeConfigs(
    { baseCurrency, quoteCurrency },
    { query: { enabled } }
  );

  const feeConfig = data?.rows?.[0];

  const { mutateAsync: createFeeConfig, isPending: createLoading } = useCreateFeeConfigs();
  const { mutateAsync: updateFeeConfig, isPending: updateLoading } = useUpdateFeeConfigs();

  // The minimum fee amounts are denominated in the quote currency, so they are cut
  // to that currency's own precision rather than a fixed number of digits. The meta
  // travelling with the config wins; the currencies config covers the create path,
  // where there is no existing config to read meta from.
  const { data: currencies } = useCurrencies();
  const quoteCurrencyPrecision =
    feeConfig?.quoteCurrencyData?.precision ??
    (quoteCurrency ? currencies?.metaByCode?.[quoteCurrency]?.precision : undefined);

  const saveFeeConfig = async ({
    buy_fee_rate,
    sell_fee_rate,
    minimum_buy_fee_amount,
    minimum_sell_fee_amount,
  }: SaveMarketFeeConfigInput) => {
    if (!baseCurrency || !quoteCurrency) return;

    if (feeConfig?.id) {
      // Nothing changed → nothing is written. The form holds the fee in display
      // units (toman, cut to the currency precision), so sending an untouched value
      // back can still alter what is stored: a 12345 rial floor reads as 1234 toman
      // and would be saved as 12340. Every market save runs through here.
      const isUnchanged =
        buy_fee_rate === feeConfig.buyFeeRate &&
        sell_fee_rate === feeConfig.sellFeeRate &&
        minimum_buy_fee_amount === feeConfig.minimumBuyFeeAmount &&
        minimum_sell_fee_amount === feeConfig.minimumSellFeeAmount;
      if (isUnchanged) return;

      await updateFeeConfig({
        id: feeConfig.id,
        buyFeeRate: buy_fee_rate,
        sellFeeRate: sell_fee_rate,
        minimumBuyFeeAmount: minimum_buy_fee_amount,
        minimumSellFeeAmount: minimum_sell_fee_amount,
        quoteCurrency,
        quoteCurrencyPrecision,
        isActive: feeConfig.isActive ?? true,
      });
    } else {
      await createFeeConfig({
        baseCurrency,
        quoteCurrency,
        buyFeeRate: buy_fee_rate,
        sellFeeRate: sell_fee_rate,
        minimumBuyFeeAmount: minimum_buy_fee_amount,
        minimumSellFeeAmount: minimum_sell_fee_amount,
        quoteCurrencyPrecision,
      });
    }
  };

  return {
    feeConfig,
    isFetchingFeeConfig: isFetching,
    isSavingFeeConfig: createLoading || updateLoading,
    saveFeeConfig,
  };
};
