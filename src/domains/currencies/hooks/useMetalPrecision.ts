import type { MetalType } from '@/api/generated/api';

import { useCallback } from 'react';

import { useCurrencies } from './useCurrencies';

/**
 * Precision lookup for metal payloads that carry no `metal_meta` of their own
 * (delivery orders, physical pieces, transfer items, vault totals). A FALLBACK
 * only: wherever the response does carry meta, that precision wins and this is
 * not consulted.
 *
 * The match is (metal, karat), because that pair — GOLD18, GOLD24, SILVER999,
 * SILVER925 — is a separate currency each, with its own precision. The karat is
 * also what disambiguates them from the metal's other codes (GOLD_OUNCE,
 * GOLD_MESGHAL, …), which quote a different unit entirely and must never answer
 * a gram question.
 *
 * `karat` may be omitted only for a figure that genuinely spans karats — a
 * vault's whole gold holding, an order's totals across lines of different
 * karats. There is no one currency behind such a figure, so rather than blend
 * two currencies' precisions this answers only when every karat of that metal
 * declares the SAME one, and gives up when they disagree. Giving up means the
 * value is rendered at full length: better a long figure than one truncated by
 * a precision that belongs to a different currency.
 */
export const useMetalPrecision = () => {
  const { data } = useCurrencies();
  const metaByCode = data?.metaByCode;

  return useCallback(
    (metal: MetalType, karat?: number | null): string | undefined => {
      if (!metaByCode) return undefined;

      // `karat != null` is what marks a gram-denominated code; the ounce and
      // mesghal codes carry no karat and are excluded by the same test.
      const gramMetas = Object.values(metaByCode).filter(
        (meta) => meta.code.startsWith(metal) && meta.karat != null
      );

      if (!gramMetas.length) return undefined;

      if (karat != null) return gramMetas.find((meta) => meta.karat === karat)?.precision;

      const [{ precision }] = gramMetas;
      return gramMetas.every((meta) => meta.precision === precision) ? precision : undefined;
    },
    [metaByCode]
  );
};
