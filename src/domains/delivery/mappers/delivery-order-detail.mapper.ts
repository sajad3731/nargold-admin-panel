import type {
  CurrencyMeta,
  CurrencyType,
  DeliveryOrderDetailOutputDTOV1,
  DeliveryOrderItemOutputDTOV1,
  DeliveryOrderItemStatusType,
  DeliveryOrderPaymentOutputDTOV1,
  MetalType,
} from '@/api/generated/api';
import type { MetalPrecisionResolver } from '@/utils/number';

import {
  formatAmountByCurrency,
  formatGrams,
  percent,
  PURITY_REFERENCE,
  removePhoneCountryPrefix,
  rialToToman,
} from '@/utils/number';

// ----------------------------------------------------------------------
// Every gram and money figure on this DTO is cut to the precision the backend
// defines for its own unit — the currencies config states how many decimals mean
// anything, and anything past that is noise on an admin's screen.
//
// The order carries a `metal_meta` of its own and that is what every gram figure
// below is cut to. The payments carry no currency meta, and a metal-less order
// carries none either, so both resolvers are still supplied by the caller
// (`useMetalPrecision` / `useCurrencyMeta`) as the fallback:
//   grams  → the order's own meta, else the config by the order's metal at the
//            item's karat where there is one
//   money  → the payment's own `source_currency_type`
// ----------------------------------------------------------------------

/** Resolves a currency's config entry from its code — `useCurrencyMeta`. */
export type CurrencyMetaResolver = (code?: CurrencyType | null) => CurrencyMeta | undefined;

export interface DeliveryOrderDetailResolvers {
  metalPrecision?: MetalPrecisionResolver;
  currencyMeta?: CurrencyMetaResolver;
}

/** `DeliveryOrderItemOutputDTOV1` with its gram fields cut for display. */
export type MappedDeliveryOrderItem = DeliveryOrderItemOutputDTOV1;

/**
 * `DeliveryOrderPaymentOutputDTOV1` where `source_amount` is display-ready
 * (rial → toman for IRR, its currency's precision otherwise) and the gram field
 * is cut to the order's metal precision.
 */
export type MappedDeliveryOrderPayment = DeliveryOrderPaymentOutputDTOV1;

/**
 * One physical piece, projected off its line item.
 *
 * The API groups by product line — each `items[]` entry carries a `quantity`
 * and the serials assigned to it so far — but a piece is what actually gets a
 * serial, so every line is expanded into `quantity` of these. Field names are
 * kept from the owning item, since a piece is a projection of one.
 */
export interface MappedDeliveryOrderPiece {
  /** Owning line-item uuid — keeps a piece traceable back to its item. */
  delivery_order_item_uuid: string;
  /** نوع (product line title, e.g. «شمش ۰.۵ گرمی»). */
  product_title: string;
  /** جنس — the order metal, translated at render time. */
  metal_type: MetalType;
  /** وزن (گرم) — display-ready nominal weight of one piece. */
  nominal_weight_grams: string;
  /** عیار — karat/fineness of the piece. */
  karat: number;
  /**
   * «معادل عیار X» — display-ready settlement grams for one piece. Computed by
   * the BACKEND, not here; `purity_reference` on the order says which عیار it is
   * expressed at (۷۵۰ gold / ۹۹۹ silver).
   */
  settlement_grams_per_unit: string;
  /** Serial already assigned to this piece (empty until handed over). */
  serial_number: string;
  /**
   * Assignment status of the OWNING line, not of this single piece — the API
   * tracks it per item. `PARTIALLY_ASSIGNED` is what tells the admin that some
   * pieces of this line still need a serial.
   */
  item_status_type: DeliveryOrderItemStatusType;
}

// ----------------------------------------------------------------------

const mapItem = (
  item: DeliveryOrderItemOutputDTOV1,
  precision?: string | null
): MappedDeliveryOrderItem => ({
  ...item,
  nominal_weight_grams: formatGrams(item.nominal_weight_grams, precision),
  settlement_grams_per_unit: formatGrams(item.settlement_grams_per_unit, precision),
  // A rate, not a weight: no gram precision applies.
  making_fee_percent: percent(item.making_fee_percent, undefined, true),
  unit_settlement_grams: formatGrams(item.unit_settlement_grams, precision),
  total_settlement_grams: formatGrams(item.total_settlement_grams, precision),
});

/** Expands each already-mapped line into `quantity` pieces, in item order. */
const expandPieces = (
  items: MappedDeliveryOrderItem[],
  metalType: MetalType
): MappedDeliveryOrderPiece[] =>
  items.flatMap((item) =>
    Array.from({ length: item.quantity }, (_, i) => ({
      delivery_order_item_uuid: item.delivery_order_item_uuid,
      item_status_type: item.item_status_type,
      product_title: item.product_title,
      metal_type: metalType,
      nominal_weight_grams: item.nominal_weight_grams,
      karat: item.karat,
      settlement_grams_per_unit: item.settlement_grams_per_unit,
      serial_number: item.serial_numbers[i] ?? '',
    }))
  );

const mapPayment = (
  payment: DeliveryOrderPaymentOutputDTOV1,
  { currencyMeta, gramPrecision }: { currencyMeta?: CurrencyMetaResolver; gramPrecision?: string }
): MappedDeliveryOrderPayment => ({
  ...payment,
  // The currency CODE stays the authority for the rial → toman conversion; the
  // meta only supplies the precision. Passing the meta alone would silently drop
  // that conversion whenever the currencies config has not loaded yet, and an
  // IRR figure under a «تومان» label reads 10x high.
  source_amount: formatAmountByCurrency(
    payment.source_amount,
    payment.source_currency_type,
    currencyMeta?.(payment.source_currency_type)
  ),
  // A rial amount, despite the name carrying no `_irr` suffix (confirmed with
  // the backend). Converted like every other IRR figure — an unconverted rial
  // reaching the UI under a «تومان» label reads 10x high.
  rate_snapshot: rialToToman(payment.rate_snapshot),
  settlement_grams: formatGrams(payment.settlement_grams, gramPrecision),
});

/**
 * `DeliveryOrderDetailOutputDTOV1` with its original snake_case keys, where the
 * root `delivery_order_uuid` is exposed as `id`, the gram fields are trimmed, and
 * each payment's `source_amount` is converted at the currency boundary. All other
 * keys (including nested item/payment uuids) pass through untouched.
 */
export interface MappedDeliveryOrderDetail extends Omit<
  DeliveryOrderDetailOutputDTOV1,
  'delivery_order_uuid'
> {
  id: DeliveryOrderDetailOutputDTOV1['delivery_order_uuid'];
  /** `items` expanded to one entry per physical piece — see `expandPieces`. */
  pieces: MappedDeliveryOrderPiece[];
  /**
   * عیار that `settlement_grams_per_unit` / the settlement totals are expressed
   * at — ۷۵۰ for gold, ۹۹۹ for silver. An order is single-metal, so unlike a
   * transfer this is always resolvable and the column can be labelled per order.
   */
  purity_reference: number;
}

export const mapDeliveryOrderDetail = (
  {
    delivery_order_uuid,
    total_product_grams,
    making_fee_grams,
    shipping_fee_grams,
    total_settlement_grams,
    settlement_unit_price_irr,
    items,
    payments,
    user,
    ...order
  }: DeliveryOrderDetailOutputDTOV1,
  { metalPrecision, currencyMeta }: DeliveryOrderDetailResolvers = {}
): MappedDeliveryOrderDetail => {
  // The order's own meta is the backend's statement for this order's metal, so
  // it wins outright. Without one, each (metal, karat) is a currency of its own
  // and the config answers per pair: items name their own karat and are cut
  // exactly; the order-level totals span every line, so they take the order's
  // karat when there is just one and fall back to what the metal's currencies
  // agree on when the lines differ (see `useMetalPrecision`).
  const orderMetaPrecision = order.metal_meta?.precision;
  const orderKarats = new Set(items.map(({ karat }) => karat));
  const totalPrecision =
    orderMetaPrecision ??
    metalPrecision?.(order.metal_type, orderKarats.size === 1 ? [...orderKarats][0] : undefined);

  // Pieces are projected off the *mapped* items, so their grams are already
  // display-ready rather than raw.
  const mappedItems = items.map((item) =>
    mapItem(item, orderMetaPrecision ?? metalPrecision?.(order.metal_type, item.karat))
  );

  return {
    id: delivery_order_uuid,
    total_product_grams: formatGrams(total_product_grams, totalPrecision),
    making_fee_grams: formatGrams(making_fee_grams, totalPrecision),
    shipping_fee_grams: formatGrams(shipping_fee_grams, totalPrecision),
    total_settlement_grams: formatGrams(total_settlement_grams, totalPrecision),
    // Destructured and converted rather than left to the `...order` spread: it
    // is the one money field on this DTO, and a rial figure reaching the UI
    // under a «تومان» label would read 10× high. Unused today — converted here
    // so it is correct the first time something renders it.
    settlement_unit_price_irr: rialToToman(settlement_unit_price_irr),
    items: mappedItems,
    pieces: expandPieces(mappedItems, order.metal_type),
    purity_reference: PURITY_REFERENCE[order.metal_type].label,
    payments: payments.map((payment) =>
      mapPayment(payment, { currencyMeta, gramPrecision: totalPrecision })
    ),
    user: { ...user, phone_number: removePhoneCountryPrefix(user.phone_number) },
    ...order,
  };
};
