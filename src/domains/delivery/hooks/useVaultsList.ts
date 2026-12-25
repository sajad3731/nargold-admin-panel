import type { MappedSearchVaultsInput } from '@/domains/delivery/mappers/search-vaults.mapper';

import { useMemo } from 'react';

import { useSearchVaults } from '@/domains/delivery/hooks/useSearchVaults';

type QueryOptions = Parameters<typeof useSearchVaults>[1];

/** First page at the API max page size — the vault list is far smaller in
 *  practice, so one request covers every select/lookup in the delivery pages. */
const DEFAULT_PARAMS: MappedSearchVaultsInput = { page: 0, rowsPerPage: 100 };

/**
 * The vault list as select options. A thin wrapper over `useSearchVaults` —
 * same endpoint, same mapper, same query key, so callers passing identical
 * params share one cache entry. Hands back `vaults` already defaulted to `[]`
 * so call sites don't repeat `data?.rows ?? []`.
 *
 * `params` is merged over the defaults — pass filters, or `rowsPerPage` to
 * page through instead. The full query result is spread through for
 * `isLoading`, `error`, `refetch`, and `options` reaches react-query untouched
 * (e.g. `{ query: { enabled: open } }` to hold the request until a modal opens).
 *
 * Exposes both shapes: `options` for plain `{ label, value }` selects, and the
 * full `vaults` rows for consumers that need more than a label (disabling the
 * current selection, resolving a vault name from its id).
 */
export const useVaultsList = (params?: MappedSearchVaultsInput, options?: QueryOptions) => {
  const query = useSearchVaults({ ...DEFAULT_PARAMS, ...params }, options);
  const rows = query.data?.rows;

  // Memoised on `rows`, which react-query keeps stable between refetches that
  // change nothing: the option list is passed down into selects, so a fresh
  // array on every render would re-render each of them for no reason.
  const optionList = useMemo(
    () => rows?.map(({ id, name }) => ({ label: name, value: id })),
    [rows]
  );

  return { ...query, vaults: rows ?? [], options: optionList };
};
