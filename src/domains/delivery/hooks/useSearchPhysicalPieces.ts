import type { SearchPhysicalPiecesOutputDTOV1 } from '@/api/generated/api';
import type { MappedSearchPhysicalPiecesInput } from '@/domains/delivery/mappers/search-physical-pieces.mapper';

import { useCallback } from 'react';

import { useSearchPhysicalPiecesApiV1AdminDeliveryPhysicalPiecesGet } from '@/api/generated/api';

import { useMetalPrecision } from '@/domains/currencies/hooks/useMetalPrecision';
import {
  mapPhysicalPiece,
  mapSearchPhysicalPiecesInput,
} from '@/domains/delivery/mappers/search-physical-pieces.mapper';

type OriginalQueryOptions = Parameters<
  typeof useSearchPhysicalPiecesApiV1AdminDeliveryPhysicalPiecesGet
>;

/**
 * Search wrapper for physical pieces (site-wide, filterable by vault / serial /
 * status). Maps the camelCase filter input to the generated params and each row
 * to `MappedPhysicalPiece`.
 *
 * Each row carries its own `metal_meta`, so the gram figures are cut to the
 * metal's real precision; the currencies config stands in for a row that arrives
 * without meta — see `useMetalPrecision`.
 */
export const useSearchPhysicalPieces = (
  params?: MappedSearchPhysicalPiecesInput,
  options?: OriginalQueryOptions[1]
) => {
  // Fallback only — the row's own `metal_meta` wins wherever it is present.
  const metalPrecision = useMetalPrecision();

  // Memoised for a stable identity — see the note in `useSearchVaults`.
  const select = useCallback(
    ({ items, ...data }: SearchPhysicalPiecesOutputDTOV1) => ({
      ...data,
      rows:
        items?.map((item) => mapPhysicalPiece(item, metalPrecision(item.metal_type, item.karat))) ??
        [],
    }),
    [metalPrecision]
  );

  return useSearchPhysicalPiecesApiV1AdminDeliveryPhysicalPiecesGet(
    params ? mapSearchPhysicalPiecesInput(params) : undefined,
    {
      query: {
        queryKey: ['physical-pieces', params],
        ...options?.query,
        select,
      },
    }
  );
};
