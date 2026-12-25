import type { SortDirection } from '@mui/material';
import type {
  CurrencyType,
  OTCTradeOutputDTOV1,
  OTCTradeStatusType,
  SearchOtcTradesApiV1AdminOtcTradesGetParams,
  StrategyType,
  TradeSideType,
} from '@/api/generated/api';

import type { DateInput } from '@/utils/date';

import { toApiDateTime } from '@/utils/date';
import {
  addDecimalStrings,
  formatAmountByCurrency,
  multiplyDecimalStrings,
  normalizeAndTrimDecimal,
  resolvePurityReferenceByCurrency,
  subtractDecimalStrings,
} from '@/utils/number';
import { sortOrderCorrection, tablePageCorrection } from '@/utils/table';

//-------------------------------------------------------------------------

const orderByMapper: Partial<Record<string, 'created_at'>> = {
  createdAt: 'created_at',
};

//-------------------------------------------------------------------------

// The purity reference («معادل عیار X») is NOT declared here — it lives once, in
// `PURITY_REFERENCE` (@/utils/number), shared with the delivery mappers, so the
// per-metal divisor can only ever be changed in one place.

/**
 * Trade figures derived purely from a trade's flat fields. Shared by the search
 * and detail mappers (via `deriveOtcTradeFigures`) so the trades table and the
 * trade modal show exactly the same money figures.
 */
export interface OtcTradeFigures {
  /** Metal weight in grams: BUY → expected_output, SELL → input. */
  weight: string;
  /** `fee_amount` in the quote currency (toman for IRR) — the fee BEFORE the discount. */
  fee_amount: string;
  /** `discount_amount` in the quote currency (toman for IRR); null when there is none. */
  discount_amount: string | null;
  /** `fee_amount − discount_amount`, floored at zero, in the quote currency (toman for IRR). */
  discounted_fee_amount: string;
  /** `insurance_fee_amount` in toman — insurance is always charged in rial. BUY only. */
  insurance_fee_amount: string;
  /** The fee before the discount, in grams of the base metal (fee / unit price). */
  total_fee_in_grams: string;
  /** The discounted fee, in grams of the base metal. */
  discounted_fee_in_grams: string;
  /** Weight re-expressed at the metal's reference purity (gold → 750/18k, silver → 999). */
  purity_equivalent_weight: string;
  /** عیار number for the equivalent label (750 for gold, 999 for silver); null for non-metal. */
  purity_reference: number | null;
  /**
   * Trade value (weight × unit price) in the quote currency: whole toman for IRR,
   * the quote's own precision otherwise. A string, so no digit is lost to a float.
   */
  amount: string;
  /**
   * What the user finally pays (BUY: value + discounted fee + insurance) or
   * receives (SELL: value − discounted fee), in the quote currency (toman for IRR).
   */
  final_total_amount: string;
}

/** A raw decimal string floored at zero; null (a malformed figure) stays null. */
const floorAtZero = (value: string | null): string | null =>
  value != null && value.startsWith('-') ? '0' : value;

/**
 * Compute the trade figures (weight, fees, discount, insurance, purity-equivalent
 * weight, trade value, final total) from a trade's flat fields. Used by both
 * `mapSearchOtcTrades` and `mapOtcTradeDetail` so both expose identical numbers
 * without duplicating the formulas.
 */
export const deriveOtcTradeFigures = (trade: OTCTradeOutputDTOV1): OtcTradeFigures => {
  const isBuy = trade.side_type === 'BUY';
  const { base_currency: base, base_currency_meta: baseMeta, quote_currency: quote } = trade;
  const quoteMeta = trade.quote_currency_meta;
  const karat = baseMeta?.karat;

  const weight = isBuy ? trade?.expected_output_amount : trade?.input_amount;

  // Money is worked on the raw backend strings (rial) and converted to toman
  // once, at the end — cutting each part to toman first drifts a sum.

  // The backend sends `fee_amount` before the discount, so it is taken off here.
  // Floored at zero: a discount larger than the fee waives the fee, it never
  // turns into a credit.
  const rawDiscountedFee = floorAtZero(
    subtractDecimalStrings(trade.fee_amount, trade.discount_amount)
  );

  // What the user finally pays or receives. There is no insurance on a SELL.
  //
  // Every figure here is rial today — trades are gold/silver against IRR — so
  // they are summed as raw rial. If a non-rial quote (e.g. USDT) is ever listed,
  // `total_value`, the fee and the discount arrive in that quote currency while
  // the insurance stays rial: convert the insurance into the quote first, at the
  // trade's own rate — `insurance_fee_amount × total_value / value_in_irr` — and
  // only then add it. Its display override below stays `'IRR'` (toman) either way.
  const rawValueWithFee =
    rawDiscountedFee == null
      ? null
      : isBuy
        ? addDecimalStrings(trade.total_value, rawDiscountedFee)
        : subtractDecimalStrings(trade.total_value, rawDiscountedFee);
  const rawFinalTotal =
    isBuy && rawValueWithFee != null
      ? addDecimalStrings(rawValueWithFee, trade.insurance_fee_amount)
      : rawValueWithFee;

  // A fee expressed in grams = fee / unit price. Both raw values share the same
  // (rial) unit, so the ratio is unit-agnostic. Formatting through the
  // base-currency helper trims float noise to the base precision and gracefully
  // yields '' for a zero/blank price (avoids Infinity/NaN reaching the UI).
  const feeInGrams = (rawFee: string | null) =>
    rawFee == null
      ? ''
      : formatAmountByCurrency(
          String(Number(rawFee) / Number(trade.applied_price)),
          base,
          baseMeta
        );

  // Weight re-expressed at the metal's reference purity, trimmed to the base
  // precision. Scale by `karat / referenceKarat`: gold GOLD18 → ×1, GOLD24 →
  // ×1.333 (18k=750 ref); silver SILVER999 → ×1, SILVER925 → ×0.926 (999 ref).
  const purityRef = resolvePurityReferenceByCurrency(base);
  const purityEquivalentWeight = purityRef
    ? formatAmountByCurrency(
        String(((karat || 0) / purityRef.referenceKarat) * Number(weight)),
        base,
        baseMeta
      )
    : '';

  // Trade value = weight × unit price, multiplied on the string form (`Number`
  // drifts on both factors and loses integer precision on large rial figures)
  // with the raw price, then formatted once in the quote currency: IRR drops to
  // whole toman (rial/toman carry no decimals), any other currency keeps its
  // decimals at its own precision.
  const amount = formatAmountByCurrency(
    multiplyDecimalStrings(weight, trade.applied_price) ?? '0',
    quote,
    quoteMeta
  );

  return {
    weight,
    // Display-ready overrides of the raw fee fields.
    fee_amount: formatAmountByCurrency(trade.fee_amount, quote, quoteMeta),
    discount_amount: formatAmountByCurrency(trade.discount_amount, quote, quoteMeta),
    insurance_fee_amount: formatAmountByCurrency(trade.insurance_fee_amount, 'IRR'),
    discounted_fee_amount: formatAmountByCurrency(rawDiscountedFee, quote, quoteMeta) ?? '',
    total_fee_in_grams: feeInGrams(trade.fee_amount),
    discounted_fee_in_grams: feeInGrams(rawDiscountedFee),
    purity_equivalent_weight: purityEquivalentWeight,
    purity_reference: purityRef?.label ?? null,
    amount,
    final_total_amount: formatAmountByCurrency(rawFinalTotal, quote, quoteMeta) ?? '',
  };
};

export interface MappedSearchOtcTradesInput {
  page?: number;
  rowsPerPage?: number;
  orderBy?: string;
  order?: SortDirection;
  id?: string | null;
  baseCurrency?: CurrencyType;
  quoteCurrency?: CurrencyType | null;
  /**
   * UI-side currency filters — «ارز پرداختی» / «ارز دریافتی». The API only knows
   * base/quote, so these are resolved against `side` before being sent.
   */
  paidCurrency?: CurrencyType | null;
  receivedCurrency?: CurrencyType | null;
  side?: TradeSideType | null;
  strategy?: StrategyType | null;
  status?: OTCTradeStatusType | null;
  isParent?: boolean | null;
  /** Whatever the range picker holds — a dayjs, a Date, or nothing at all. */
  from?: DateInput;
  to?: DateInput;
}

/**
 * A trade is always stored as base/quote, while the trades panel filters by the
 * side the user actually pays and receives: a BUY pays quote and receives base,
 * a SELL is the mirror. Without a side the buy orientation is used, which is the
 * only orientation the API can express.
 */
const resolveCurrencies = (input: MappedSearchOtcTradesInput) => {
  const isSell = input.side === 'SELL';

  return {
    base_currency: input.baseCurrency ?? (isSell ? input.paidCurrency : input.receivedCurrency),
    quote_currency: input.quoteCurrency ?? (isSell ? input.receivedCurrency : input.paidCurrency),
  };
};

export const mapSearchOtcTradesInput = (
  input: MappedSearchOtcTradesInput
): SearchOtcTradesApiV1AdminOtcTradesGetParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  sort_column: input.orderBy ? orderByMapper[input.orderBy] : undefined,
  sort_order: input.order !== undefined ? sortOrderCorrection(input.order) : undefined,
  user_uuid: input.id,
  side_type: input.side,
  strategy_type: input.strategy,
  status_type: input.status,
  is_parent: input.isParent,
  // Both ends are inclusive and the picker only offers whole days, so the range
  // runs from midnight of the first day to the last moment of the last.
  date_from: toApiDateTime(input.from, 'start'),
  date_to: toApiDateTime(input.to, 'end'),
  ...resolveCurrencies(input),
});

//-------------------------------------------------------------------------

/**
 * `OTCTradeOutputDTOV1` with its original snake_case keys, where the amount
 * fields (`input_amount`, `expected_output_amount`, `output_amount`) are
 * overridden with display-ready values (rial → toman for IRR, currency
 * precision otherwise), plus the shared trade figures (which also override the
 * fee fields) and a few derived fields.
 */
export interface MappedSearchOtcTrades extends OTCTradeOutputDTOV1, OtcTradeFigures {
  /** Persian name of the currency the user pays — BUY → quote, SELL → base. */
  payment_currency?: string;
  /** Persian name of the currency the user receives — BUY → base, SELL → quote. */
  received_currency?: string;
  /** Display-ready `input_amount` (what the user pays). */
  payment_amount: string;
  /** Display-ready `output_amount` (what the user receives); null until filled. */
  received_amount: string | null;
  /** `applied_price` formatted to the quote precision (rial → toman). */
  unit_price: string;
  is_quote_rial: boolean;
}

export const mapSearchOtcTrades = (trade: OTCTradeOutputDTOV1): MappedSearchOtcTrades => {
  const isBuy = trade.side_type === 'BUY';

  // -------------------------------------------------------------------------
  // ۱. تابع کمکی برای اعمال Precision روی مقادیر Quote (با هندل کردن ریال)
  // -------------------------------------------------------------------------
  const formatQuoteAmount = (value: string) =>
    formatAmountByCurrency(value, trade.quote_currency, trade.quote_currency_meta);

  // -------------------------------------------------------------------------
  // ۲. تابع کمکی برای اعمال Precision روی مقادیر Base
  // -------------------------------------------------------------------------
  const formatBaseAmount = (value: string) =>
    normalizeAndTrimDecimal(value, {
      precision: trade.base_currency_meta?.precision,
    });

  // -------------------------------------------------------------------------

  // input_amount = سمتی که کاربر می‌پردازد (BUY → Quote، SELL → Base)
  // output_amount = سمتی که کاربر دریافت می‌کند (BUY → Base، SELL → Quote) — ممکن است null باشد
  const payment_amount = isBuy
    ? formatQuoteAmount(trade.input_amount) // BUY: کاربر Quote (مثل ریال/تتر) پرداخت می‌کند
    : formatBaseAmount(trade.input_amount); // SELL: کاربر Base (مثل بیت‌کوین) پرداخت می‌کند

  const received_amount = trade.output_amount
    ? isBuy
      ? formatBaseAmount(trade.output_amount) // BUY: کاربر Base دریافت می‌کند
      : formatQuoteAmount(trade.output_amount) // SELL: کاربر Quote دریافت می‌کند
    : null;

  return {
    ...trade,
    // Display-ready amount overrides, matching payment_amount/received_amount
    // so consumers (e.g. the settlements table) never convert.
    input_amount: payment_amount,
    expected_output_amount: isBuy
      ? formatBaseAmount(trade.expected_output_amount)
      : formatQuoteAmount(trade.expected_output_amount),
    output_amount: received_amount,
    payment_currency: isBuy
      ? trade.quote_currency_meta?.persian_name
      : trade.base_currency_meta?.persian_name,
    received_currency: isBuy
      ? trade.base_currency_meta?.persian_name
      : trade.quote_currency_meta?.persian_name,
    payment_amount,
    received_amount,
    // Unit Price (قیمت اعمال شده): همیشه ارزش Base بر مبنای Quote هست، پس فرمت Quote می‌گیره
    unit_price: formatQuoteAmount(trade.applied_price),
    is_quote_rial: trade.quote_currency === 'IRR',
    // Shared trade figures (weight, fees, discount, insurance, final total, …),
    // computed from the raw trade so they match the detail mapper exactly.
    ...deriveOtcTradeFigures(trade),
  };
};
