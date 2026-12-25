import type { CreateOTCFeeConfigRestInputDTOV1, CurrencyType } from '@/api/generated/api';

import { normalizeAndTrimDecimal, percent, toRialByCurrency } from '@/utils/number';

// ================================================================= //

export interface MappedCreateFeeConfigsInput {
  baseCurrency: CurrencyType;
  quoteCurrency: CurrencyType;
  buyFeeRate: number | string;
  sellFeeRate: number | string;
  minimumBuyFeeAmount: number | string;
  minimumSellFeeAmount: number | string;
  /** Precision step of the quote currency the minimum fee amounts are denominated in. */
  quoteCurrencyPrecision?: number | string;
  isActive?: boolean;
}

export const mapCreateFeeConfigsInput = (
  input: MappedCreateFeeConfigsInput
): CreateOTCFeeConfigRestInputDTOV1 => ({
  base_currency_type: input.baseCurrency,
  quote_currency_type: input.quoteCurrency,
  // Form holds the percent (e.g. 1); convert to a fraction (0.01) for the backend.
  buy_fee_rate: percent(input.buyFeeRate),
  sell_fee_rate: percent(input.sellFeeRate),
  // Floor amounts, not rates — cut to the quote currency precision; an IRR floor
  // is entered in toman and goes out as rial.
  minimum_buy_fee_amount: toRialByCurrency(
    normalizeAndTrimDecimal(String(input.minimumBuyFeeAmount), {
      precision: input.quoteCurrencyPrecision,
    }),
    input.quoteCurrency
  ),
  minimum_sell_fee_amount: toRialByCurrency(
    normalizeAndTrimDecimal(String(input.minimumSellFeeAmount), {
      precision: input.quoteCurrencyPrecision,
    }),
    input.quoteCurrency
  ),
  is_active: input.isActive,
});
