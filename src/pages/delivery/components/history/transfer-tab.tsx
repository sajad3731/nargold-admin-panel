import type { SearchVaultTransfersSortColumnsType } from '@/api/generated/api';
import type { TableHeadCellProps } from '@/components/table';
import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { Table, TableBody } from '@mui/material';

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
import { vaultTransfersSearchConfig } from '@/configs/search-configs';
import { useSearchVaultTransfers } from '@/domains/delivery/hooks/useSearchVaultTransfers';
import { useVaultsList } from '@/domains/delivery/hooks/useVaultsList';
import type { MappedSearchVaultTransfersInput } from '@/domains/delivery/mappers/search-vault-transfers.mapper';
import { useTableSearchParams } from '@/hooks/use-table-search-params';

import { TransferDetailsModal } from './transfer-details-modal';
import { TransferSearchForm } from './table/transfer-search-form';
import { TransferTableRow } from './table/transfer-table-row';
import { getTransferSchema, transferDefaultValues, type TransferFormValues } from './table/schema';

// ─────────────────────────────────────────────────────────────────────────────
// "انتقال" — the inter-vault transfer log. Clicking a row opens the transfer
// details modal (read-only, or with the signed-paper upload and the receive
// action when the admin holds those permissions).
//
// Scoped to a vault, the tab shows that vault's outgoing *and* incoming
// transfers: the endpoint's `vault_uuid` filter matches either side, so this is
// one ordinary server-paginated search in both modes.
// ─────────────────────────────────────────────────────────────────────────────

interface TransferTabProps {
  /** Scope to a single vault. Omitted on the standalone all-vaults page. */
  vaultId?: string;
}

export const TransferTab: FC<TransferTabProps> = ({ vaultId }) => {
  // ── State ────────────────────────────────────────────────────────────────
  const [openTransferId, setOpenTransferId] = useState<string | null>(null);

  // ── Hooks ────────────────────────────────────────────────────────────────
  const { t } = useTranslate('common');
  const { can } = useRoles();

  // The details modal is not a route, so opening it is gated here: without the
  // detail read the dialog would mount and its only request would 403.
  const canReadTransfer = can(PERM.getVaultTransferApiV1AdminDeliveryTransfersTransferUuidGet);

  // Only the مبدا/مقصد *filters* need the vault list — each row carries its own
  // two vault objects, names included, so the columns never wait on this.
  const canReadVaults = can(PERM.searchVaultsApiV1AdminDeliveryVaultsGet);

  const table = useTable({
    defaultOrderBy: 'created_at',
    defaultOrder: 'desc',
    defaultRowsPerPage: 10,
  });

  const methods = useForm<TransferFormValues>({
    resolver: zodResolver(getTransferSchema(t) as any),
    defaultValues: transferDefaultValues,
    mode: 'onSubmit',
  });

  const { options: vaultOptions } = useVaultsList(undefined, {
    query: { enabled: canReadVaults && !vaultId },
  });

  // ── Params ───────────────────────────────────────────────────────────────
  // The vault-scoped mode fixes both vault sides itself, so those two filters
  // are only forwarded on the standalone page.
  const params = useTableSearchParams<MappedSearchVaultTransfersInput, TransferFormValues>({
    control: methods.control,
    searchField: 'search',
    searchConfig: vaultTransfersSearchConfig,
    filterFields: vaultId
      ? ['status_types']
      : ['status_types', 'source_vault_uuid', 'destination_vault_uuid'],
    table,
  });

  // ── Data ─────────────────────────────────────────────────────────────────
  // `vault_uuid` matches a transfer on either side, so one request covers a
  // vault's outgoing and incoming rows.
  const { data, isLoading } = useSearchVaultTransfers({ ...params, vault_uuid: vaultId });
  const rows = data?.rows ?? [];
  const totalCount = data?.total_count ?? 0;

  const TABLE_HEAD: TableHeadCellProps<SearchVaultTransfersSortColumnsType>[] = [
    { label: t('row') },
    { id: 'transferor_name', label: t('transferor') },
    { label: t('source-vault') },
    { label: t('destination-vault') },
    { label: t('number-of-pieces') },
    { label: t('total-net-weight') },
    { id: 'created_at', label: t('date') },
    { id: 'status_type', label: t('status') },
  ];

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <>
      <Form methods={methods}>
        <TransferSearchForm vaultOptions={vaultId || !canReadVaults ? undefined : vaultOptions} />
      </Form>

      <Scrollbar>
        <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 960 }}>
          <TableHeadCustom
            order={table.order}
            orderBy={table.orderBy}
            headCells={TABLE_HEAD}
            rowCount={totalCount}
            numSelected={table.selected.length}
            onSort={table.onSort}
          />
          <TableBody>
            {isLoading ? (
              <TableSkeleton rowCount={table.rowsPerPage} cellCount={TABLE_HEAD.length} />
            ) : (
              rows.map((row, index) => (
                <TransferTableRow
                  key={row.id}
                  row={row}
                  rowNumber={table.page * table.rowsPerPage + index + 1}
                  onClick={canReadTransfer ? () => setOpenTransferId(row.id) : undefined}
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

      <TransferDetailsModal
        open={!!openTransferId}
        transferId={openTransferId}
        onClose={() => setOpenTransferId(null)}
      />
    </>
  );
};
