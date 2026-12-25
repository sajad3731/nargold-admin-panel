import type { TableHeadCellProps } from '@/components/table';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState, type FC } from 'react';
import { useForm } from 'react-hook-form';

import { Paper, Table, TableBody } from '@mui/material';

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

import type { SearchDeliveryOrdersSortColumnsType } from '@/api/generated/api';
import { DeliveryOrderStatusType } from '@/api/generated/api';
import { useRoles } from '@/auth/context/use-roles';
import { PERM } from '@/auth/permissions.generated';
import { deliverySearchConfig } from '@/configs/search-configs';
import { useSearchDeliveryOrders } from '@/domains/delivery/hooks/useSearchDeliveryOrders';
import type { MappedSearchDeliveryOrdersInput } from '@/domains/delivery/mappers/search-delivery-orders.mapper';
import { useTableSearchParams } from '@/hooks/use-table-search-params';
import type { DeliveryRequestMode } from '@/pages/delivery';
import { RequestModal } from '@/pages/delivery/components/modal/request';
import { useParams } from '@/routes/hooks';
import { defaultValues, getRequestsSchema, type FormValues } from './table/schema';
import { RequestsSearchForm } from './table/search-form';
import { RequestsTableRow } from './table/table-row';

// ─────────────────────────────────────────────────────────────────────────────

const VaultRequests: FC = () => {
  // ── State ────────────────────────────────────────────────────────────────
  const [requestModal, setRequestModal] = useState<{
    open: boolean;
    id?: string;
    mode: DeliveryRequestMode;
  }>({ open: false, mode: 'VIEW' });

  // ── Hooks ────────────────────────────────────────────────────────────────
  const { t } = useTranslate('common');
  // The tab is scoped to the vault in the route — `vault_uuid` is not a filter.
  const { id } = useParams();
  const { can } = useRoles();

  // The request modal is not a route, so opening it is gated here: without the
  // detail read the dialog would mount and its only request would 403.
  const canReadOrder = can(PERM.getDeliveryOrderApiV1AdminDeliveryOrdersOrderUuidGet);

  const table = useTable({
    defaultOrderBy: 'created_at',
    defaultOrder: 'desc',
    defaultRowsPerPage: 10,
  });

  const requestsMethods = useForm<FormValues>({
    resolver: zodResolver(getRequestsSchema(t) as any),
    defaultValues,
    mode: 'onSubmit',
  });

  // ── Params ───────────────────────────────────────────────────────────────
  const params = useTableSearchParams<MappedSearchDeliveryOrdersInput, FormValues>({
    control: requestsMethods.control,
    searchField: 'search',
    filterFields: [
      'metal_types',
      'status_types',
      'request_date_from',
      'request_date_to',
      'delivery_date_from',
      'delivery_date_to',
    ],
    searchConfig: deliverySearchConfig,
    table,
  });

  // ── Data ─────────────────────────────────────────────────────────────────
  const { data, isLoading } = useSearchDeliveryOrders({ ...params, vault_uuid: id });
  const rows = data?.rows ?? [];
  const rowsLength = data?.total_count || 0;

  // ── Table head (per tab) ────────────────────────────────────────────────────
  // No خزانه column: every row here belongs to the vault in the route. Only the
  // columns the endpoint can sort by carry an `id`.
  const REQUESTS_HEAD: TableHeadCellProps<SearchDeliveryOrdersSortColumnsType>[] = [
    { label: t('row') },
    { id: 'request_number', label: t('request-number') },
    { label: t('customer-name') },
    { label: t('genre') },
    { label: t('number-of-pieces') },
    { label: t('total-weight') },
    { id: 'created_at', label: t('request-date') },
    { id: 'delivered_at', label: t('delivery-date') },
    { id: 'status_type', label: t('status'), align: 'center' },
  ];

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <Paper>
      <Form methods={requestsMethods}>
        <RequestsSearchForm />
      </Form>

      <Scrollbar>
        <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 960 }}>
          <TableHeadCustom
            order={table.order}
            orderBy={table.orderBy}
            headCells={REQUESTS_HEAD}
            rowCount={rowsLength}
            numSelected={table.selected.length}
            onSort={table.onSort}
          />
          <TableBody>
            {isLoading ? (
              <TableSkeleton rowCount={table.rowsPerPage} cellCount={REQUESTS_HEAD.length} />
            ) : (
              rows.map((row, index) => (
                <RequestsTableRow
                  key={row.id}
                  row={row}
                  rowNumber={table.page * table.rowsPerPage + index + 1}
                  onRowClick={
                    canReadOrder
                      ? () =>
                          setRequestModal({
                            open: true,
                            id: row.id,
                            // Only a SUBMITTED request can still be acted on in
                            // this phase — everything past it is read-only.
                            mode:
                              row.status_type === DeliveryOrderStatusType.SUBMITTED
                                ? 'EDIT'
                                : 'VIEW',
                          })
                      : undefined
                  }
                />
              ))
            )}
            <TableNoData notFound={!isLoading && !rowsLength} />
          </TableBody>
        </Table>
      </Scrollbar>

      <TablePaginationCustom
        page={table.page}
        count={rowsLength}
        rowsPerPage={table.rowsPerPage}
        onPageChange={table.onChangePage}
        onRowsPerPageChange={table.onChangeRowsPerPage}
      />

      <RequestModal
        open={requestModal.open}
        mode={requestModal.mode}
        requestId={requestModal.id}
        onClose={() => setRequestModal((prev) => ({ ...prev, open: false }))}
      />
    </Paper>
  );
};

export default VaultRequests;
