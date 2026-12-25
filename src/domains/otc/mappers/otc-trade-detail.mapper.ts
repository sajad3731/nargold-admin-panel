import type {
  CurrencyMeta,
  OTCOrderAttemptOutputDTOV1,
  OTCTradeOutputDTOV1,
  OTCTradeSettlementOutputDTOV1,
} from '@/api/generated/api';

import { formatAmountByCurrency, percent } from '@/utils/number';

import { deriveOtcTradeFigures, type OtcTradeFigures } from './search-otc-trades.mapper';

// ----------------------------------------------------------------------

/** `OTCOrderAttemptOutputDTOV1` with its amount fields display-formatted in place. */
export type MappedOtcAttempt = OTCOrderAttemptOutputDTOV1;

/** `OTCTradeSettlementOutputDTOV1` with its amount fields display-formatted in place. */
export type MappedOtcSettlement = OTCTradeSettlementOutputDTOV1;

/**
 * `OTCTradeOutputDTOV1` with its original snake_case keys, where the amount
 * fields are overridden with display-ready values (rial → toman for IRR,
 * currency precision otherwise), plus derived fields.
 */
export interface MappedOtcTradeDetail
  extends Omit<OTCTradeOutputDTOV1, 'attempts' | 'settlement' | 'children'>, OtcTradeFigures {
  attempts: MappedOtcAttempt[];
  settlement: MappedOtcSettlement | null;
  has_settlement: boolean;
  /** Currency the mismatch is denominated in: BUY → base, SELL → quote (the user's receive currency). */
  mismatch_currency: string;
  /** Signed mismatch value for coloring/sorting/filtering. `0` when no settlement. */
  mismatch_signed_number: number;
  /**
   * The same signed mismatch as the display-ready decimal STRING it arrived as.
   * `mismatch_signed_number` is fine to compare against zero but must never be
   * summed — totalling money through floats drifts once per value and again on
   * every addition. Aggregations read this instead. `'0'` when no settlement.
   */
  mismatch_signed_amount: string;
  /** TRIANGLE legs. Capped at depth 1 — children of children are not populated by the backend. */
  displayed_children: MappedOtcTradeDetail[];
}

// ----------------------------------------------------------------------

/** The currencies (and their meta) a trade's amounts are denominated in. */
interface CurrencyContext {
  base: string;
  baseMeta: CurrencyMeta | null;
  quote: string;
  quoteMeta: CurrencyMeta | null;
  /** Currency the user receives — BUY → base, SELL → quote. Also the mismatch currency. */
  output: string;
  outputMeta: CurrencyMeta | null;
}

const mapAttempt = (
  attempt: OTCOrderAttemptOutputDTOV1,
  ctx: CurrencyContext
): MappedOtcAttempt => ({
  ...attempt,
  requested_amount: formatAmountByCurrency(attempt.requested_amount, ctx.base, ctx.baseMeta),
  filled_amount: formatAmountByCurrency(attempt.filled_amount, ctx.base, ctx.baseMeta),
  executed_price: formatAmountByCurrency(attempt.executed_price, ctx.quote, ctx.quoteMeta),
  provider_fee_amount: formatAmountByCurrency(
    attempt.provider_fee_amount,
    ctx.quote,
    ctx.quoteMeta
  ),
});

const mapSettlement = (
  settlement: OTCTradeSettlementOutputDTOV1,
  ctx: CurrencyContext
): MappedOtcSettlement => ({
  ...settlement,
  mismatch_amount: formatAmountByCurrency(settlement.mismatch_amount, ctx.output, ctx.outputMeta),
  spread_income_amount: formatAmountByCurrency(
    settlement.spread_income_amount,
    ctx.quote,
    ctx.quoteMeta
  ),
  fee_income_amount: formatAmountByCurrency(settlement.fee_income_amount, ctx.quote, ctx.quoteMeta),
  provider_cost_amount: formatAmountByCurrency(
    settlement.provider_cost_amount,
    ctx.quote,
    ctx.quoteMeta
  ),
  gross_profit_amount: formatAmountByCurrency(
    settlement.gross_profit_amount,
    ctx.quote,
    ctx.quoteMeta
  ),
  net_profit_amount: formatAmountByCurrency(settlement.net_profit_amount, ctx.quote, ctx.quoteMeta),
});

/**
 * Map an `OTCTradeOutputDTOV1` (with nested attempts/settlement/children) to the
 * detail shape the modal and settlements page consume.
 *
 * @param depth recursion guard; children are mapped at depth 1 only, since the
 * backend does not populate children-of-children.
 */
export const mapOtcTradeDetail = (trade: OTCTradeOutputDTOV1, depth = 0): MappedOtcTradeDetail => {
  const isBuy = trade.side_type === 'BUY';

  const ctx: CurrencyContext = {
    base: trade.base_currency,
    baseMeta: trade.base_currency_meta,
    quote: trade.quote_currency,
    quoteMeta: trade.quote_currency_meta,
    output: isBuy ? trade.base_currency : trade.quote_currency,
    outputMeta: isBuy ? trade.base_currency_meta : trade.quote_currency_meta,
  };

  // Currency the user pays in — BUY → quote, SELL → base.
  const inputCurrency = isBuy ? ctx.quote : ctx.base;
  const inputMeta = isBuy ? ctx.quoteMeta : ctx.baseMeta;

  const settlement = trade.settlement ? mapSettlement(trade.settlement, ctx) : null;

  const { attempts, children, ...rest } = trade;

  return {
    ...rest,
    // Display-ready overrides of the raw amount fields. The fee fields (fee,
    // discount, insurance) come from the shared trade figures below, so the
    // trades table and this detail show the very same numbers.
    input_amount: formatAmountByCurrency(trade.input_amount, inputCurrency, inputMeta),
    output_amount: formatAmountByCurrency(trade.output_amount, ctx.output, ctx.outputMeta),
    market_price: formatAmountByCurrency(trade.market_price, ctx.quote, ctx.quoteMeta),
    applied_price: formatAmountByCurrency(trade.applied_price, ctx.quote, ctx.quoteMeta),
    provider_fee_amount: formatAmountByCurrency(
      trade.provider_fee_amount,
      ctx.quote,
      ctx.quoteMeta
    ),
    total_value: formatAmountByCurrency(trade.total_value, ctx.quote, ctx.quoteMeta),
    value_in_irr: formatAmountByCurrency(trade.value_in_irr, 'IRR'),
    // Rates are stored as fractions; the UI reads them as percent and appends «٪».
    spread_rate: percent(trade.spread_rate, undefined, true),
    fee_rate: percent(trade.fee_rate, undefined, true),
    insurance_fee_rate: percent(trade.insurance_fee_rate, undefined, true),
    // Derived fields.
    settlement,
    has_settlement: settlement !== null,
    mismatch_currency: ctx.output,
    mismatch_signed_number: Number(settlement?.mismatch_amount ?? 0) || 0,
    mismatch_signed_amount: settlement?.mismatch_amount || '0',
    attempts: (attempts ?? []).map((attempt) => mapAttempt(attempt, ctx)),
    displayed_children:
      depth === 0 ? (children ?? []).map((child) => mapOtcTradeDetail(child, depth + 1)) : [],
    ...deriveOtcTradeFigures(trade),
  };
};
