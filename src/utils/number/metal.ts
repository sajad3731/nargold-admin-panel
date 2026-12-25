import type { MetalType } from '@/api/generated/api';

import { CONFIG } from '@/global-config';
import { normalizeAndTrimDecimal } from './format';

// Metal weight handling: gram figures and the «معادل عیار X» derived weight.
// Everything here is a mapper-boundary helper — the UI only adds separators and
// units on top of what these return.

/**
 * Resolves the gram precision of a (metal, karat) pair — `useMetalPrecision`
 * from the currencies domain. Mappers take it as an argument rather than calling
 * the hook, so they stay pure. `karat` is optional: a metal-level figure (a
 * vault's gold total, an order's totals across karats) has none to quote.
 */
export type MetalPrecisionResolver = (
  metal: MetalType,
  karat?: number | null
) => string | undefined;

/**
 * Precision of a gram figure, in priority order:
 *  1. the DTO's own `metal_meta.precision` — always wins when the response has it
 *  2. the currencies-config precision for the same (metal, karat) — see
 *     `useMetalPrecision`, used only where the payload carries no meta
 *  3. `CONFIG.metalPrecision` — last resort so a derived figure never leaks raw
 *     float noise (e.g. 3.3333333333333335) into a table cell
 */
export const resolveMetalPrecision = (...candidates: (string | null | undefined)[]): string =>
  candidates.find((precision) => !!precision) ?? CONFIG.metalPrecision;

/**
 * Make a raw backend gram figure display-ready. Without a precision this only
 * trims meaningless trailing zeros (the value is the backend's own and is
 * already exact); with one it is also truncated to that many decimals.
 */
export const formatGrams = (value: string, precision?: string | null): string =>
  normalizeAndTrimDecimal(value, precision ? { precision } : undefined);

/**
 * Reference purity behind the «معادل عیار X» figure, keyed by metal. `karat`
 * mixes scales — gold is quoted in karats (18/24), silver in fineness (999/925)
 * — so the divisor is expressed in the SAME units as `karat`:
 *  - Gold: 18k IS the 750 reference → divide by 18, label as ۷۵۰.
 *  - Silver: pure 999 is the reference → divide by 999, label as ۹۹۹.
 *
 * `label` is the عیار number shown to the user, and is why this is not called
 * "750": for silver the figure is a 999-equivalent and labelling it ۷۵۰ would be
 * plainly wrong.
 */
export const PURITY_REFERENCE: Record<MetalType, { referenceKarat: number; label: number }> = {
  GOLD: { referenceKarat: 18, label: 750 },
  SILVER: { referenceKarat: 999, label: 999 },
};

/** Resolve the purity reference from a currency code (e.g. GOLD18, SILVER925). */
export const resolvePurityReferenceByCurrency = (currencyCode: string) => {
  if (currencyCode.startsWith('GOLD')) return PURITY_REFERENCE.GOLD;
  if (currencyCode.startsWith('SILVER')) return PURITY_REFERENCE.SILVER;
  return null;
};

/**
 * Weight re-expressed at its metal's reference purity: `weight × karat / ref`.
 * Gold 18k → ×1, 24k → ×1.333 (عیار ۷۵۰); silver 999 → ×1, 925 → ×0.926 (عیار ۹۹۹).
 *
 * The ratio is a repeating decimal for most karats (24/18 = 1.333…), so the
 * result has to be truncated no matter how it is computed — which is exactly
 * what `precision` is for. The arithmetic is therefore plain float and the
 * precision trim is what makes it exact: metal precision is ~0.001g while double
 * error is ~1e-16, so the noise is removed well below the significant digit.
 * Money never goes through here — that path is string-based end to end
 * (`rialToToman` / `tomanToRial`).
 */
export const purityEquivalentRawGrams = (
  weightGrams: string,
  karat: number,
  metal: MetalType
): string => {
  const { referenceKarat } = PURITY_REFERENCE[metal];
  const weight = Number(weightGrams);

  if (!Number.isFinite(weight) || !referenceKarat) return '';

  return String((weight * karat) / referenceKarat);
};

/** `purityEquivalentRawGrams` trimmed to the metal's precision, for display. */
export const purityEquivalentGrams = (
  weightGrams: string,
  karat: number,
  metal: MetalType,
  precision?: string | null
): string =>
  formatGrams(
    purityEquivalentRawGrams(weightGrams, karat, metal),
    resolveMetalPrecision(precision)
  );

/**
 * Total of a set of gram figures. Feed it the UNTRUNCATED parts: the sum is
 * truncated once, at the end, because `sum(truncate(xᵢ)) ≠ truncate(sum(xᵢ))` —
 * truncating each row first and adding those up loses a little on every line.
 */
export const sumGrams = (values: string[], precision?: string | null): string =>
  formatGrams(
    String(values.reduce((sum, value) => sum + (Number(value) || 0), 0)),
    resolveMetalPrecision(precision)
  );
