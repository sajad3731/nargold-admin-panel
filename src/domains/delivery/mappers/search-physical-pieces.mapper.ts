import type {
  PhysicalPieceOutputDTOV1,
  SearchPhysicalPiecesApiV1AdminDeliveryPhysicalPiecesGetParams as SearchPhysicalPiecesParams,
} from '@/api/generated/api';

import dayjs from 'dayjs';

import type { MetalPrecisionResolver } from '@/utils/number';

import {
  formatGrams,
  PURITY_REFERENCE,
  purityEquivalentGrams,
  purityEquivalentRawGrams,
  sumGrams,
} from '@/utils/number';
import { sortOrderCorrection, tablePageCorrection } from '@/utils/table';

//-------------------------------------------------------------------------

type DateParam = SearchPhysicalPiecesParams['intake_at_from'] | dayjs.Dayjs;

export interface MappedSearchPhysicalPiecesInput extends Omit<
  SearchPhysicalPiecesParams,
  'intake_at_from' | 'intake_at_to' | 'exit_at_from' | 'exit_at_to'
> {
  page?: SearchPhysicalPiecesParams['page'];
  rowsPerPage?: SearchPhysicalPiecesParams['page_size'];
  orderBy?: SearchPhysicalPiecesParams['sort_column'];
  order?: SearchPhysicalPiecesParams['sort_order'];
  /** The date-range pickers hand back `Dayjs`; serialised to ISO on the way out. */
  intake_at_from?: DateParam;
  intake_at_to?: DateParam;
  exit_at_from?: DateParam;
  exit_at_to?: DateParam;
}

/**
 * Axios would serialise a Dayjs instance as a JSON blob (it is neither a string
 * nor a `Date`), so the range-picker values are normalised here, at the mapper
 * boundary, rather than in the form.
 */
const toIsoParam = (value: DateParam): string | null | undefined => {
  if (value === null || value === undefined) return value;

  const date = dayjs(value);
  return date.isValid() ? date.toISOString() : undefined;
};

export const mapSearchPhysicalPiecesInput = ({
  page,
  rowsPerPage,
  orderBy,
  order,
  intake_at_from,
  intake_at_to,
  exit_at_from,
  exit_at_to,
  ...input
}: MappedSearchPhysicalPiecesInput): SearchPhysicalPiecesParams => ({
  page: tablePageCorrection(page),
  page_size: rowsPerPage,
  sort_column: orderBy,
  sort_order: order !== undefined ? sortOrderCorrection(order) : undefined,
  intake_at_from: toIsoParam(intake_at_from),
  intake_at_to: toIsoParam(intake_at_to),
  exit_at_from: toIsoParam(exit_at_from),
  exit_at_to: toIsoParam(exit_at_to),
  ...input,
});

//-------------------------------------------------------------------------

/**
 * `PhysicalPieceOutputDTOV1` with its original snake_case keys. The DTO carries
 * no uuid — `serial_number` is the piece's identity and is exposed as `id` too
 * (transfer items are added by serial).
 *
 * `purity_equivalent_grams` is derived, and comes with the `purity_reference` it
 * is expressed at (۷۵۰ for gold, ۹۹۹ for silver) so the UI can label the column
 * per row instead of calling every metal "۷۵۰".
 *
 * Gram precision follows the usual chain: the row's own `metal_meta` when the
 * response carries one, else the `precision` the caller resolved from the
 * currencies config (see `useMetalPrecision`). Every displayed gram figure is
 * cut to it, the backend's own `nominal_weight_grams` included — it is the
 * backend's statement of how many decimals mean anything for this metal, so
 * more of them is noise on screen.
 *
 * `raw_nominal_weight_grams` keeps the untruncated figure, because the totals in
 * `totalPieceFigures` have to be summed BEFORE they are cut — adding up already
 * truncated rows loses a little on every line.
 */
export type MappedPhysicalPiece = ReturnType<typeof mapPhysicalPiece>;

export const mapPhysicalPiece = (
  { nominal_weight_grams, ...piece }: PhysicalPieceOutputDTOV1,
  precision?: string | null
) => {
  // The row's own meta wins wherever it is present; the caller's resolver is
  // only the stand-in for a row that arrives without one.
  const gramPrecision = piece.metal_meta?.precision ?? precision;

  return {
    id: piece.serial_number,
    nominal_weight_grams: formatGrams(nominal_weight_grams, gramPrecision),
    raw_nominal_weight_grams: nominal_weight_grams,
    purity_equivalent_grams: purityEquivalentGrams(
      nominal_weight_grams,
      piece.karat,
      piece.metal_type,
      gramPrecision
    ),
    purity_reference: PURITY_REFERENCE[piece.metal_type].label,
    ...piece,
  };
};

/**
 * Footer totals for a set of selected pieces (the transfer and add-item flows
 * both select pieces and total them up).
 *
 * Lives here rather than in the modals so the arithmetic sits at the mapper
 * boundary with everything else. Both figures are summed from the UNTRUNCATED
 * weights and cut once at the end — `sum(truncate(xᵢ)) ≠ truncate(sum(xᵢ))`, and
 * adding up the display values would lose a step of precision per row.
 *
 * `purityReference` is only set when the whole selection is one metal — a mixed
 * selection sums ۷۵۰- and ۹۹۹-equivalents and has no single عیار to label the
 * total with. The precision is likewise only resolvable while the selection is a
 * single (metal, karat); a mixed one falls back to the config default, since the
 * total is one figure and can only be rendered at one precision.
 */
export const totalPieceFigures = (
  pieces: MappedPhysicalPiece[],
  metalPrecision?: MetalPrecisionResolver
) => {
  const references = new Set(pieces.map(({ purity_reference }) => purity_reference));
  const buckets = new Set(pieces.map(({ metal_type, karat }) => `${metal_type}:${karat}`));

  const precision =
    buckets.size === 1 && pieces[0]
      ? (pieces[0].metal_meta?.precision ?? metalPrecision?.(pieces[0].metal_type, pieces[0].karat))
      : undefined;

  return {
    count: pieces.length,
    netWeight: sumGrams(
      pieces.map(({ raw_nominal_weight_grams }) => raw_nominal_weight_grams),
      precision
    ),
    purityEquivalent: sumGrams(
      pieces.map((piece) =>
        purityEquivalentRawGrams(piece.raw_nominal_weight_grams, piece.karat, piece.metal_type)
      ),
      precision
    ),
    purityReference: references.size === 1 ? [...references][0] : null,
  };
};
