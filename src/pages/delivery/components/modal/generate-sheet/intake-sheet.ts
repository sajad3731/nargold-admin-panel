import type { ProductRow } from './schema';

import dayjs from 'dayjs';

// ─────────────────────────────────────────────────────────────────────────────
// The bullion-strike sheet (شیت ضرب شمش).
//
// The sheet is not an API resource — the backend has no generate endpoint. It is
// the *input* side of one: the operator downloads it, writes a serial next to
// every piece the mint struck, and posts it back to
// `POST /admin/delivery/pieces/intake-sheet`. So its columns are exactly the
// keys of `PieceIntakeRowDTOV1`, in the order `parseScannedPayload` reads them
// back off a box QR — the two formats have to stay one format.
//
// Deliberately no UTF-8 BOM: Excel does not need one here (every value is ASCII
// — enum names and numbers), and a BOM would glue itself to the first header
// cell and break both our own CSV reader and a strict backend parse.
// ─────────────────────────────────────────────────────────────────────────────

const COLUMNS = [
  'serial_number',
  'metal_type',
  'form_type',
  'nominal_weight_grams',
  'karat',
] as const;

const escapeCell = (value: string): string => {
  if (!value) return '';
  const escaped = value.replace(/"/g, '""');
  return /[",\n]/.test(value) ? `"${escaped}"` : escaped;
};

/**
 * One line per physical piece: a row of `count` pieces becomes `count` lines
 * that differ only in the serial the operator is about to write in.
 */
export const productRowsToSheetLines = (products: ProductRow[]): string[][] =>
  products.flatMap(({ formType, metalType, weight, karat, count }) =>
    Array.from({ length: count }, () => ['', metalType, formType, weight, karat])
  );

export const buildIntakeSheetCsv = (products: ProductRow[]): string =>
  [
    COLUMNS.join(','),
    ...productRowsToSheetLines(products).map((line) => line.map(escapeCell).join(',')),
  ].join('\n');

/** Hand the generated sheet to the browser as a download. */
export const downloadIntakeSheet = (products: ProductRow[]): void => {
  const blob = new Blob([buildIntakeSheetCsv(products)], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = `bullion-strike-sheet-${dayjs().format('YYYYMMDD-HHmm')}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
