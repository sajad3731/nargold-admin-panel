import type { CurrencyType, UpdateOTCFeeConfigRestInputDTOV1 } from '@/api/generated/api';

import { normalizeAndTrimDecimal, percent, toRialByCurrency } from '@/utils/number';

// ================================================================= //

export interface MappedUpdateFeeConfigsInput {
  id: string;
  buyFeeRate: number | string;
  sellFeeRate: number | string;
  minimumBuyFeeAmount: number | string;
  minimumSellFeeAmount: number | string;
  /** Quote currency the minimum fee amounts are denominated in — decides the rial conversion. */
  quoteCurrency: CurrencyType;
  /** Precision step of the quote currency the minimum fee amounts are denominated in. */
  quoteCurrencyPrecision?: number | string;
  isActive: boolean;
}

export const mapUpdateFeeConfigsInput = (
  input: MappedUpdateFeeConfigsInput
): UpdateOTCFeeConfigRestInputDTOV1 & { id: string } => ({
  id: input.id,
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
