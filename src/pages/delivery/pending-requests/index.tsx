import type { TableHeadCellProps } from '@/components/table';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState, type FC } from 'react';
import { useForm } from 'react-hook-form';

import { Paper, Stack, Table, TableBody, Typography } from '@mui/material';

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
import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';
import { deliverySearchConfig } from '@/configs/search-configs';
import { useSearchDeliveryOrders } from '@/domains/delivery/hooks/useSearchDeliveryOrders';
import type { MappedSearchDeliveryOrdersInput } from '@/domains/delivery/mappers/search-delivery-orders.mapper';
import { useTableSearchParams } from '@/hooks/use-table-search-params';
import { paths } from '@/routes/paths';
import type { DeliveryRequestMode } from '..';
import { RequestModal } from '../components/modal/request';
import { DeliveryTableRow } from '../components/table/delivery-table-row';
import { defaultValues, getFormSchema, type FormValues } from '../components/table/schema';
import { SearchForm } from '../components/table/search-form';
import { OrdersSummaryCards } from './components/orders-summary-cards';

// ─────────────────────────────────────────────────────────────────────────────

const DeliveryPendingRequest: FC = () => {
  // ── State ────────────────────────────────────────────────────────────────
  const [requestModal, setRequestModal] = useState<{
    open: boolean;
    id?: string;
    mode: DeliveryRequestMode;
  }>({ open: false, mode: 'VIEW' });

  // ── Hooks ────────────────────────────────────────────────────────────────
  const { t } = useTranslate('common');
  const { can } = useRoles();

  // The request modal is not a route, so opening it is gated here: without the
  // detail read the dialog would mount and its only request would 403.
  const canReadOrder = can(PERM.getDeliveryOrderApiV1AdminDeliveryOrdersOrderUuidGet);

  const table = useTable({
    defaultOrderBy: 'created_at',
    defaultOrder: 'desc',
    defaultRowsPerPage: 10,
  });

  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t) as any),
    defaultValues,
    mode: 'onSubmit',
  });

  // ── Params ───────────────────────────────────────────────────────────────
  const params = useTableSearchParams<MappedSearchDeliveryOrdersInput, FormValues>({
    control: methods.control,
    searchField: 'search',
    filterFields: [
      'vault_uuid',
      'metal_types',
      'request_date_from',
      'request_date_to',
      'delivery_date_from',
      'delivery_date_to',
    ],
    searchConfig: deliverySearchConfig,
    table,
  });

  // ── Data ─────────────────────────────────────────────────────────────────
  // The page *is* the pending queue, so the status is pinned rather than filtered
  // — which is why the shared form's status picker is hidden above.
  const { data, isLoading } = useSearchDeliveryOrders({
    ...params,
    status_types: [DeliveryOrderStatusType.SUBMITTED],
  });
  const rows = data?.rows ?? [];

  // ── Table head ───────────────────────────────────────────────────────────
  // Only the columns the endpoint can sort by carry an `id`; a head cell without
  // one is inert, which is what keeps the derived columns unsortable.
  const TABLE_HEAD: TableHeadCellProps<SearchDeliveryOrdersSortColumnsType>[] = [
    { label: t('row') },
    { id: 'request_number', label: t('request-number') },
    { label: t('customer-name') },
    { label: t('vault') },
    { label: t('genre') },
    { label: t('number-of-pieces') },
    { label: t('total-weight') },
    { label: t('delivery-type') },
    { id: 'created_at', label: t('request-date') },
    { id: 'delivered_at', label: t('delivery-date'), align: 'center' },
    { id: 'status_type', label: t('status'), align: 'center' },
  ];

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <Stack
      direction="column"
      sx={{
        width: '100%',
        rowGap: 3,
        my: 3,
      }}
    >
      <CustomBreadcrumbs
        links={[
          { name: t('in-person-delivery'), href: paths.delivery.root },
          { name: t('delivery-requests') },
        ]}
      />
      <Typography variant="h4">{t('delivery-request-list')}</Typography>
      {/* summary cards — the block owns the orders-summary request, so hiding
          it is what keeps that call from firing. */}
      <Can perm={PERM.getDeliveryOrdersSummaryApiV1AdminDeliveryOrdersSummaryGet}>
        <OrdersSummaryCards />
      </Can>

      <Paper className="ss02">
        <Form methods={methods}>
          <SearchForm hideStatus />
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
                    <DeliveryTableRow
                      key={row.id}
                      row={row}
                      rowNumber={table.page * table.rowsPerPage + index + 1}
                      isPendingRequestsPage
                      onRowClick={
                        canReadOrder
                          ? () =>
                              setRequestModal({
                                open: true,
                                id: row.id,
                                // Only a SUBMITTED request can still be acted on
                                // in this phase — everything past it is read-only.
                                mode:
                                  row.status_type === DeliveryOrderStatusType.SUBMITTED
                                    ? 'EDIT'
                                    : 'VIEW',
                              })
                          : undefined
                      }
                    />
                  ))}
                  <TableNoData notFound={!rows.length} />
                </>
              )}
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

      <RequestModal
        open={requestModal.open}
        mode={requestModal.mode}
        requestId={requestModal.id}
        onClose={() => setRequestModal((prev) => ({ ...prev, open: false }))}
      />
    </Stack>
  );
};

export default DeliveryPendingRequest;
