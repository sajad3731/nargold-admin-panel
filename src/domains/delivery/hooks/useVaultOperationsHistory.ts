import { useQueries } from '@tanstack/react-query';
import { useMemo } from 'react';

import { searchVaultOperationsApiV1AdminDeliveryVaultsVaultUuidOperationsGet } from '@/api/generated/api';

import { useMetalPrecision } from '@/domains/currencies/hooks/useMetalPrecision';

import {
  mapSearchVaultOperation,
  mapSearchVaultOperationsInput,
  type MappedSearchVaultOperation,
  type MappedSearchVaultOperationsInput,
} from '@/domains/delivery/mappers/search-vault-operations.mapper';

// ─────────────────────────────────────────────────────────────────────────────
// Entry & exit history, for one vault or for all of them.
//
// The operations endpoint is scoped to a single vault by its path
// (`/vaults/{uuid}/operations`) — there is no global variant. So the "all
// vaults" mode of the history screen fans out over the vault list and merges
// the results client-side, newest first.
//
//   one vault  → one request, server-paginated, `total_count` from the API.
//   many       → one request per vault at the API's max page size, merged,
//                sorted by `created_at` desc, then paged in memory.
//
// The fan-out therefore covers the most recent `MAX_ROWS_PER_VAULT` operations
// per vault rather than the full history; `isTruncated` says when that cap was
// actually hit, so the UI can tell the user. Swap the whole branch for a single
// request the day the backend exposes a global operations search.
// ─────────────────────────────────────────────────────────────────────────────

/** The endpoint's documented `page_size` maximum. */
const MAX_ROWS_PER_VAULT = 100;

export interface UseVaultOperationsHistoryOptions {
  /** Vaults to read. One → server pagination; several → merged client-side. */
  vaultUuids: string[];
  /** Filters + `page` / `rowsPerPage`, as accepted by the search mapper. */
  params?: MappedSearchVaultOperationsInput;
  enabled?: boolean;
}

export interface VaultOperationsHistoryResult {
  rows: MappedSearchVaultOperation[];
  totalCount: number;
  isLoading: boolean;
  /** True while several vaults are merged in memory (see the note above). */
  isAggregated: boolean;
  /** True when at least one vault returned more rows than were fetched. */
  isTruncated: boolean;
}

export const useVaultOperationsHistory = ({
  vaultUuids,
  params,
  enabled = true,
}: UseVaultOperationsHistoryOptions): VaultOperationsHistoryResult => {
  const { page = 0, rowsPerPage = 10, ...filters } = params ?? {};
  const isAggregated = vaultUuids.length !== 1;

  // Fallback only — a row's own `metal_meta` wins wherever it is present.
  const metalPrecision = useMetalPrecision();

  // One vault answers page-by-page; a fan-out has to pull each vault's newest
  // rows in full before they can be ordered against one another.
  const requestParams: MappedSearchVaultOperationsInput = isAggregated
    ? { ...filters, page: 0, rowsPerPage: MAX_ROWS_PER_VAULT }
    : { ...filters, page, rowsPerPage };

  const results = useQueries({
    queries: vaultUuids.map((vaultUuid) => ({
      queryKey: ['vaults', 'operations', vaultUuid, requestParams],
      enabled: enabled && !!vaultUuid,
      queryFn: () =>
        searchVaultOperationsApiV1AdminDeliveryVaultsVaultUuidOperationsGet(
          vaultUuid,
          mapSearchVaultOperationsInput(requestParams)
        ),
    })),
  });

  const isLoading = results.some((result) => result.isLoading);
  // `results` is a fresh array on every render, so the fetch timestamps stand
  // in for its contents as the memo's dependency.
  const dataFingerprint = results.map((result) => result.dataUpdatedAt).join();

  return useMemo(() => {
    const pages = results.map((result) => result.data);

    if (!isAggregated) {
      const single = pages[0];

      return {
        rows: single?.items.map((item) => mapSearchVaultOperation(item, metalPrecision)) ?? [],
        totalCount: single?.total_count ?? 0,
        isLoading,
        isAggregated,
        isTruncated: false,
      };
    }

    const merged = pages
      .flatMap((data) => data?.items ?? [])
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map((item) => mapSearchVaultOperation(item, metalPrecision));

    const start = page * rowsPerPage;

    return {
      rows: merged.slice(start, start + rowsPerPage),
      totalCount: merged.length,
      isLoading,
      isAggregated,
      isTruncated: pages.some((data) => (data?.total_count ?? 0) > MAX_ROWS_PER_VAULT),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading, isAggregated, page, rowsPerPage, dataFingerprint, metalPrecision]);
};
