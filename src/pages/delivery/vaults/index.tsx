import type { TableHeadCellProps } from '@/components/table';

import { zodResolver } from '@hookform/resolvers/zod';
import { type FC, useState } from 'react';
import { useForm } from 'react-hook-form';

import { Paper, Stack, Table, TableBody, Typography } from '@mui/material';

import { useTranslate } from '@/locales';
import { paths } from '@/routes/paths';

import type { SearchVaultsSortColumnsType } from '@/api/generated/api';
import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from '@/components/table';

import { useRouter } from '@/routes/hooks';

import { useRoles } from '@/auth/context/use-roles';
import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { Form } from '@/components/hook-form';
import { Scrollbar } from '@/components/scrollbar';
import { vaultsSearchConfig } from '@/configs/search-configs';
import { useSearchVaults } from '@/domains/delivery/hooks/useSearchVaults';
import type { MappedSearchVaultsInput } from '@/domains/delivery/mappers/search-vaults.mapper';
import { useTableSearchParams } from '@/hooks/use-table-search-params';
import { VaultModal, type VaultModalMode } from '@/pages/delivery/vaults/components/modal/create';
import { TransferModal } from '@/pages/delivery/vaults/components/modal/transfer';
import { VAULT_TRANSFER_FLOW_PERMS } from '@/pages/delivery/vaults/components/modal/transfer/permissions';
import { SummaryBoxes } from '../components/summary-boxes';
import { defaultValues, type FormValues, getFormSchema } from './components/table/schema';
import { SearchForm } from './components/table/search-form';
import { VaultsTableRow } from './components/table/vault-table-row';

// ─────────────────────────────────────────────────────────────────────────────

const Vaults: FC = () => {
  // ── State ────────────────────────────────────────────────────────────────
  const [vaultModal, setVaultModal] = useState<{
    open: boolean;
    mode: VaultModalMode;
    id?: string;
  }>({ open: false, mode: 'CREATE' });

  const closeVaultModal = () => setVaultModal((prev) => ({ ...prev, open: false }));

  const [transferOpen, setTransferOpen] = useState(false);

  // ── Hooks ────────────────────────────────────────────────────────────────
  const { t } = useTranslate('common');
  const { push } = useRouter();
  const { can } = useRoles();

  // The detail route is guarded on the same permission, so without it the row
  // would only lead to a no-access page — it must not look clickable either.
  const canReadVault = can(PERM.getVaultApiV1AdminDeliveryVaultsVaultUuidGet);

  const table = useTable({
    defaultOrderBy: 'created_at',
    defaultOrder: 'desc',
    defaultRowsPerPage: 10,
  });

  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema()),
    defaultValues,
    mode: 'onChange',
  });

  // ── Params ───────────────────────────────────────────────────────────────
  const params = useTableSearchParams<MappedSearchVaultsInput, FormValues>({
    control: methods.control,
    searchField: 'search',
    filterFields: [],
    searchConfig: vaultsSearchConfig,
    table,
  });

  // ── Data ─────────────────────────────────────────────────────────────────
  const { data, isLoading } = useSearchVaults(params);
  const rows = data?.rows ?? [];

  // ── Table head ───────────────────────────────────────────────────────────
  // Only the columns the endpoint can actually sort by carry an `id` — a head
  // cell without one is inert, which is how the gram columns stay unsortable.
  const TABLE_HEAD: TableHeadCellProps<SearchVaultsSortColumnsType>[] = [
    { label: t('row') },
    { id: 'name', label: t('vault-name') },
    { label: t('agent') },
    { label: `${t('gold-inventory')} (${t('gram')})` },
    { label: `${t('silver-inventory')} (${t('gram')})` },
    { label: `${t('gold-reserve')} (${t('gram')})` },
    { label: `${t('silver-reserve')} (${t('gram')})` },
    { id: 'status_type', label: t('status') },
  ];

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <Stack direction="column" sx={{ width: '100%', rowGap: 3, my: 3 }}>
      <CustomBreadcrumbs
        links={[
          { name: t('in-person-delivery'), href: paths.delivery.root },
          { name: t('manage-vaults') },
        ]}
      />

      <Typography variant="h4">{t('manage-vaults')}</Typography>

      {/* summary cards — the boxes own the vaults-summary request, so hiding
          them is what keeps that call from firing. */}
      <Can perm={PERM.getVaultsSummaryApiV1AdminDeliveryVaultsSummaryGet}>
        <SummaryBoxes />
      </Can>

      <Paper>
        <Form methods={methods}>
          <SearchForm
            onAddVault={() => setVaultModal({ open: true, mode: 'CREATE' })}
            onTransfer={() => setTransferOpen(true)}
          />
        </Form>

        <Scrollbar>
          <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 960 }}>
            <TableHeadCustom
              order={table.order}
              orderBy={table.orderBy}
              headCells={TABLE_HEAD}
              rowCount={rows.length}
              numSelected={table.selected.length}
              onSort={table.onSort}
            />
            <TableBody>
              {isLoading ? (
                <TableSkeleton rowCount={table.rowsPerPage} cellCount={TABLE_HEAD.length} />
              ) : (
                <>
                  {rows.map((row, index) => (
                    <VaultsTableRow
                      key={row.id}
                      row={row}
                      rowNumber={table.page * table.rowsPerPage + index + 1}
                      onRowClick={
                        canReadVault
                          ? () => push(`${paths.delivery.vaults.root}/${row.id}`)
                          : undefined
                      }
                    />
                  ))}
                </>
              )}
              <TableNoData notFound={!rows.length} />
            </TableBody>
          </Table>
        </Scrollbar>

        <TablePaginationCustom
          page={table.page}
          count={data?.total_count ?? 0}
          rowsPerPage={table.rowsPerPage}
          onPageChange={table.onChangePage}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      </Paper>

      <VaultModal
        open={vaultModal.open}
        mode={vaultModal.mode}
        id={vaultModal.id}
        onClose={closeVaultModal}
      />

      {/* The wizard creates a real draft on step 1 and only finishes on step 3,
          so it is offered as a whole or not at all — see VAULT_TRANSFER_FLOW_PERMS. */}
      <Can allOf={VAULT_TRANSFER_FLOW_PERMS}>
        <TransferModal open={transferOpen} onClose={() => setTransferOpen(false)} />
      </Can>
    </Stack>
  );
};

export default Vaults;
