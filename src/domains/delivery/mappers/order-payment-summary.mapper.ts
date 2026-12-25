import type { DeliveryOrderPaymentSummaryOutputDTOV1 } from '@/api/generated/api';

import { formatGrams, rialToToman } from '@/utils/number';

//-------------------------------------------------------------------------
// Payment breakdown of one delivery order.
//
// The IRR figures are converted rial → toman (integer, so no precision applies);
// `fee_grams` is a weight and is cut to the precision the currencies config
// defines for the order's metal, which the caller supplies — the DTO names no
// metal of its own. See `useOrderPaymentSummary`.
//-------------------------------------------------------------------------

/** Re-exported so the hook can type its `select` without reaching for the DTO. */
export type OrderPaymentSummaryDTO = DeliveryOrderPaymentSummaryOutputDTOV1;

export interface MappedOrderPaymentSummary extends Omit<
  DeliveryOrderPaymentSummaryOutputDTOV1,
  'delivery_order_uuid'
> {
  id: DeliveryOrderPaymentSummaryOutputDTOV1['delivery_order_uuid'];
}

export const mapOrderPaymentSummary = (
  {
    delivery_order_uuid,
    fee_grams,
    fee_irr,
    total_payment_irr,
    fiat_wallet_payment_irr,
    gold_wallet_payment_irr,
    ...resetData
  }: DeliveryOrderPaymentSummaryOutputDTOV1,
  gramPrecision?: string | null
): MappedOrderPaymentSummary => ({
  id: delivery_order_uuid,
  fee_grams: formatGrams(fee_grams, gramPrecision),
  fee_irr: rialToToman(fee_irr),
  total_payment_irr: rialToToman(total_payment_irr),
  fiat_wallet_payment_irr: rialToToman(fiat_wallet_payment_irr),
  gold_wallet_payment_irr: rialToToman(gold_wallet_payment_irr),
  ...resetData,
});
