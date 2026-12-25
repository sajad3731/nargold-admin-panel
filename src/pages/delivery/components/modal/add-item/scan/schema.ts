import type { PieceIntakeRowDTOV1 } from '@/api/generated/api';

import z from 'zod';

import { MetalType, ProductFormType } from '@/api/generated/api';

// ─────────────────────────────────────────────────────────────────────────────
// The box QR carries the payload of the bulk-intake endpoint verbatim, so the
// scanned string validates against the same shape we post. Two encodings are
// accepted: the JSON body (`{ items: [...] }`, or a bare array), and the CSV of
// the intake sheet — same columns, so a sheet-derived QR works without a second
// producer format. Anything else is rejected as an unreadable code.
// ─────────────────────────────────────────────────────────────────────────────

const rowSchema = z.object({
  serial_number: z.string().trim().min(1),
  metal_type: z.enum(MetalType),
  form_type: z.enum(ProductFormType),
  // Weights arrive as strings from CSV and as numbers from JSON; the DTO allows
  // both, but coercing here keeps the table formatting and the dedupe simple.
  nominal_weight_grams: z.coerce.number().positive(),
  karat: z.coerce.number().positive(),
});

const payloadSchema = z.union([
  z.object({ items: z.array(rowSchema).min(1) }).transform(({ items }) => items),
  z.array(rowSchema).min(1),
]);

const CSV_COLUMNS = [
  'serial_number',
  'metal_type',
  'form_type',
  'nominal_weight_grams',
  'karat',
] as const;

/** CSV → row objects, keyed by the header line. Returns null when the header
 *  does not carry every column the endpoint requires. */
function parseCsv(raw: string): unknown[] | null {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) return null;

  const header = lines[0].split(',').map((cell) => cell.trim());
  if (!CSV_COLUMNS.every((column) => header.includes(column))) return null;

  return lines.slice(1).map((line) => {
    const cells = line.split(',').map((cell) => cell.trim());
    return Object.fromEntries(header.map((column, index) => [column, cells[index]]));
  });
}

/**
 * Parse one scanned QR string into intake rows. Returns null for anything that
 * is not a well-formed piece list — the caller shows "unreadable code" and
 * keeps the camera running rather than throwing.
 */
export function parseScannedPayload(raw: string): PieceIntakeRowDTOV1[] | null {
  let candidate: unknown;

  try {
    candidate = JSON.parse(raw);
  } catch {
    candidate = parseCsv(raw);
  }

  if (candidate === null || candidate === undefined) return null;

  const result = payloadSchema.safeParse(candidate);
  return result.success ? result.data : null;
}
