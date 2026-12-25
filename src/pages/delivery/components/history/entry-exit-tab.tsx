import type { TableHeadCellProps } from '@/components/table';
import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';

import { Alert, Table, TableBody } from '@mui/material';

import { useTranslate } from '@/locales';

import { Form } from '@/components/hook-form';
import { Scrollbar } from '@/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from '@/components/table';

import { useRoles } from '@/auth/context/use-roles';
import { PERM } from '@/auth/permissions.generated';
import { useVaultOperationsHistory } from '@/domains/delivery/hooks/useVaultOperationsHistory';
import { useVaultsList } from '@/domains/delivery/hooks/useVaultsList';
import type { MappedSearchVaultOperationsInput } from '@/domains/delivery/mappers/search-vault-operations.mapper';
import { useResetPageOnChange } from '@/hooks/use-reset-page-on-change';
import { useTableSearchParams } from '@/hooks/use-table-search-params';

import { EntryExitSearchForm } from './table/entry-exit-search-form';
import { EntryExitTableRow } from './table/entry-exit-table-row';
import {
  entryExitDefaultValues,
  type EntryExitFormValues,
  getEntryExitSchema,
} from './table/schema';

// ─────────────────────────────────────────────────────────────────────────────
// "ورود و خروج" — the piece-movement log.
//
// The endpoint is per-vault, so `vaultId` decides the shape of the request:
// given one, it is a plain paginated search; without one the container reads
// every vault (or the ones picked in the filter) and merges them newest-first.
// Rows are not clickable — there is no operation detail view.
// ─────────────────────────────────────────────────────────────────────────────

interface EntryExitTabProps {
  /** Scope to a single vault. Omitted on the standalone all-vaults page. */
  vaultId?: string;
}

export const EntryExitTab: FC<EntryExitTabProps> = ({ vaultId }) => {
  // ── Hooks ────────────────────────────────────────────────────────────────
  const { t } = useTranslate('common');

  const table = useTable({
    defaultOrderBy: 'created_at',
    defaultOrder: 'desc',
    defaultRowsPerPage: 10,
  });

  const methods = useForm<EntryExitFormValues>({
    resolver: zodResolver(getEntryExitSchema(t) as any),
    defaultValues: entryExitDefaultValues,
    mode: 'onSubmit',
  });

  // The vault list is only needed to fan out in all-vaults mode — and that mode
  // is impossible without it, so the container hides this tab there when the
  // admin can't read the vault list (see HistoryContainer).
  const { can } = useRoles();
  const { options: vaultOptions, vaults } = useVaultsList(undefined, {
    query: { enabled: !vaultId && can(PERM.searchVaultsApiV1AdminDeliveryVaultsGet) },
  });

  const selectedVaultUuids = useWatch({ control: methods.control, name: 'vault_uuids' });

  // One vault from the route wins; otherwise the filter narrows the fan-out,
  // and an empty filter means "every vault".
  const vaultUuids = vaultId
    ? [vaultId]
    : selectedVaultUuids?.length
      ? selectedVaultUuids
      : vaults.map(({ id }) => id);

  // ── Params ───────────────────────────────────────────────────────────────
  // `vault_uuids` is a client-side scope, not a query param, so it stays out of
  // `filterFields` — which also keeps `useTableSearchParams` from paging the
  // table on it. Narrowing the scope still produces a different (usually much
  // shorter) result set, so the reset is done here instead, ahead of the params
  // below so the new scope is never asked for on the old scope's page.
  useResetPageOnChange(table, [vaultUuids]);

  const params = useTableSearchParams<MappedSearchVaultOperationsInput, EntryExitFormValues>({
    control: methods.control,
    filterFields: ['movement_types'],
    table,
  });

  // ── Data ─────────────────────────────────────────────────────────────────
  const { rows, totalCount, isLoading, isTruncated } = useVaultOperationsHistory({
    vaultUuids,
    params,
    enabled: !!vaultUuids.length,
  });

  const TABLE_HEAD: TableHeadCellProps<string>[] = [
    { label: t('row') },
    { label: t('operation-type') },
    { label: t('serial') },
    { label: t('type') },
    { label: t('genre') },
    { label: t('weight') },
    { label: t('from-vault') },
    { label: t('to-vault') },
    { label: t('operation-status') },
    { label: t('date') },
    { label: t('by') },
  ];

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <>
      <Form methods={methods}>
        <EntryExitSearchForm vaultOptions={vaultId ? undefined : vaultOptions} />
      </Form>

      {isTruncated && (
        <Alert severity="info" sx={{ mx: 2, mb: 2 }}>
          {t('history-truncated')}
        </Alert>
      )}

      <Scrollbar>
        <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 1200 }}>
          <TableHeadCustom
            order={table.order}
            orderBy={table.orderBy}
            headCells={TABLE_HEAD}
            rowCount={totalCount}
            numSelected={table.selected.length}
            // No sortable column: the all-vaults mode merges several requests and
            // always orders them newest-first, so a header sort would be a lie.
          />
          <TableBody>
            {isLoading ? (
              <TableSkeleton rowCount={table.rowsPerPage} cellCount={TABLE_HEAD.length} />
            ) : (
              rows.map((row, index) => (
                <EntryExitTableRow
                  key={`${row.id + index}`}
                  row={row}
                  rowNumber={table.page * table.rowsPerPage + index + 1}
                />
              ))
            )}
            <TableNoData notFound={!isLoading && !totalCount} />
          </TableBody>
        </Table>
      </Scrollbar>

      <TablePaginationCustom
        page={table.page}
        count={totalCount}
        rowsPerPage={table.rowsPerPage}
        onPageChange={table.onChangePage}
        onRowsPerPageChange={table.onChangeRowsPerPage}
      />
    </>
  );
};
