import type { MetalType, PhysicalPieceStatusType, ProductFormType } from '@/api/generated/api';
import type { InventoryItem } from '../../use-inventory-groups';
import type { FormValues } from './schema';

import dayjs from 'dayjs';

import { defaultValues } from './schema';

// ===================== PIECES FILTERS ⇄ URL ===================== //
//
// The pieces filters live in the vault page's query string, which is what lets
// the موجودی tab deep-link into قطعات with a pre-filled form ("show me every
// piece behind this inventory row") and keeps that view refresh- and
// back-button-safe.
//
// Param names are the form field names, which are in turn the search endpoint's
// own param names — one vocabulary end to end, no translation table.

const ARRAY_FIELDS = ['form_types', 'metal_types', 'status_types'] as const;
const TEXT_FIELDS = ['serial_number', 'nominal_weight_grams', 'karat'] as const;
const DATE_FIELDS = ['intake_at_from', 'intake_at_to', 'exit_at_from', 'exit_at_to'] as const;

/** Every param this feature owns — used to clear stale filters on a tab switch. */
export const PIECES_FILTER_PARAMS: string[] = [...ARRAY_FIELDS, ...TEXT_FIELDS, ...DATE_FIELDS];

// ── URL → form ───────────────────────────────────────────────────────────────

/**
 * Seeds the pieces form from the query string. Anything absent or unparseable
 * falls back to `defaultValues`, so a hand-edited URL degrades to an empty
 * filter rather than an invalid form.
 */
export const piecesFiltersFromSearchParams = (sp: URLSearchParams): FormValues => {
  const date = (key: (typeof DATE_FIELDS)[number]) => {
    const raw = sp.get(key);
    if (!raw) return null;

    const parsed = dayjs(raw);
    return parsed.isValid() ? parsed : null;
  };

  return {
    ...defaultValues,
    serial_number: sp.get('serial_number') ?? defaultValues.serial_number,
    nominal_weight_grams: sp.get('nominal_weight_grams') ?? defaultValues.nominal_weight_grams,
    karat: sp.get('karat') ?? defaultValues.karat,
    form_types: sp.getAll('form_types') as ProductFormType[],
    metal_types: sp.getAll('metal_types') as MetalType[],
    status_types: sp.getAll('status_types') as PhysicalPieceStatusType[],
    intake_at_from: date('intake_at_from'),
    intake_at_to: date('intake_at_to'),
    exit_at_from: date('exit_at_from'),
    exit_at_to: date('exit_at_to'),
  };
};

// ── form → URL ───────────────────────────────────────────────────────────────

/**
 * Rebuilds the query string from the current filter values, preserving any
 * param this feature does not own (`tab`, most importantly). Empty values are
 * dropped so a cleared form leaves a clean URL.
 */
export const piecesFiltersToSearchParams = (
  values: FormValues,
  current: URLSearchParams
): URLSearchParams => {
  const next = new URLSearchParams(current);
  PIECES_FILTER_PARAMS.forEach((key) => next.delete(key));

  TEXT_FIELDS.forEach((key) => {
    const value = values[key];
    if (value) next.set(key, value);
  });

  ARRAY_FIELDS.forEach((key) => {
    (values[key] ?? []).forEach((value) => {
      if (value) next.append(key, value);
    });
  });

  DATE_FIELDS.forEach((key) => {
    const value = values[key];
    if (value && dayjs(value).isValid()) next.set(key, dayjs(value).toISOString());
  });

  return next;
};

// ── inventory row → pieces filters ───────────────────────────────────────────

/**
 * The موجودی → قطعات drill-down. An inventory row is a (metal, form type,
 * karat, nominal weight) bucket, so those four become the filter — matching the
 * row exactly, so a 0.5g/24 bar no longer drags in the 0.5g/24 coin.
 *
 * The weight is taken UNTRUNCATED (`rawWeight`, not the `weight` the card
 * shows): `nominal_weight_grams` is an exact-match param, and the displayed
 * figure has been cut to the metal's precision, so a product whose weight
 * carries more decimals than that would drill down into an empty table.
 */
export const inventoryItemToPiecesFilters = (
  item: Pick<InventoryItem, 'caliber' | 'rawWeight' | 'formType'>,
  metal: MetalType
): URLSearchParams =>
  new URLSearchParams({
    metal_types: metal,
    form_types: item.formType,
    karat: String(item.caliber),
    nominal_weight_grams: item.rawWeight,
  });
