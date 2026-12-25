import type { ManualCompleteTradeRestInputDTOV1, OTCTradeOutputDTOV1 } from '@/api/generated/api';

import { toRialByCurrency } from '@/utils/number';

//-------------------------------------------------------------------------

/**
 * The manual-completion form as the admin fills it in: every amount in the unit
 * the trade detail shows it in, so an IRR figure is toman.
 */
export interface MappedCompleteOtcTradeInput {
  otcTradeUuid: string;
  sideType: OTCTradeOutputDTOV1['side_type'];
  baseCurrency: OTCTradeOutputDTOV1['base_currency'];
  quoteCurrency: OTCTradeOutputDTOV1['quote_currency'];
  outputAmount: string;
  executedPrice: string;
  providerFeeAmount: string;
}

/**
 * Form → `POST /admin/otc/trades/{uuid}/complete` body. Each field goes back in
 * the currency `mapOtcTradeDetail` reads it in: an IRR amount entered as toman
 * leaves as rial, any other currency passes through unchanged.
 */
export const mapCompleteOtcTradeInput = (
  input: MappedCompleteOtcTradeInput
): ManualCompleteTradeRestInputDTOV1 => ({
  // What the user receives — BUY → base, SELL → quote.
  output_amount: toRialByCurrency(
    input.outputAmount,
    input.sideType === 'BUY' ? input.baseCurrency : input.quoteCurrency
  ),
  executed_price: toRialByCurrency(input.executedPrice, input.quoteCurrency),
  provider_fee_amount: toRialByCurrency(input.providerFeeAmount, input.quoteCurrency),
});
