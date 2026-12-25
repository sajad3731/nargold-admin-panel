import type { TableHeadCellProps } from '@/components/table';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  ChevronLeft,
  CirclePlus,
  History,
  LayoutList,
  Settings,
  Sheet,
  Warehouse,
} from 'lucide-react';
import { type FC, useState } from 'react';
import { useForm } from 'react-hook-form';

import { Button, Chip, Grid, Paper, Stack, Table, TableBody, Typography } from '@mui/material';

import type { SearchDeliveryOrdersSortColumnsType } from '@/api/generated/api';
import { useTableSearchParams } from '@/hooks/use-table-search-params';

import { deliverySearchConfig } from '@/configs/search-configs';
import { useTranslate } from '@/locales';

import { Form } from '@/components/hook-form/form-provider';
import { Scrollbar } from '@/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from '@/components/table';

import { DeliveryOrderStatusType } from '@/api/generated/api';
import { useRoles } from '@/auth/context/use-roles';
import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { useDeliveryOrdersSummary } from '@/domains/delivery/hooks/useDeliveryOrdersSummary';
import { useSearchDeliveryOrders } from '@/domains/delivery/hooks/useSearchDeliveryOrders';
import type { MappedSearchDeliveryOrdersInput } from '@/domains/delivery/mappers/search-delivery-orders.mapper';
import { useRouter } from '@/routes/hooks';
import { paths } from '@/routes/paths';
import { AddItemModal } from './components/modal/add-item';
import { ADD_ITEM_FLOW_PERMS } from './components/modal/add-item/permissions';
import { GenerateSheetModal } from './components/modal/generate-sheet';
import { SHEET_FLOW_PERMS } from './components/modal/generate-sheet/permissions';
import { RequestModal } from './components/modal/request';
import { SummaryBoxes } from './components/summary-boxes';
import { DeliveryTableRow } from './components/table/delivery-table-row';
import { defaultValues, type FormValues, getFormSchema } from './components/table/schema';
import { SearchForm } from './components/table/search-form';

export type DeliveryRequestMode = 'EDIT' | 'VIEW';

// ─────────────────────────────────────────────────────────────────────────────
const Delivery: FC = () => {
  // ── State ────────────────────────────────────────────────────────────────
  const [isGenerateSheetOpen, setIsGenerateSheetOpen] = useState(false);
  const [isAddItemOpen, setIsAddItemOpen] = useState(false);
  const [requestModal, setRequestModal] = useState<{
    open: boolean;
    id?: string;
    mode: DeliveryRequestMode;
  }>({ open: false, mode: 'VIEW' });

  // ── Hooks ────────────────────────────────────────────────────────────────
  const { t } = useTranslate('common');
  const { push } = useRouter();
  const { can, canAny, canAll } = useRoles();

  // The request modal is not a route, so opening it is gated here: without the
  // detail read the dialog would mount and its only request would 403.
  const canReadOrder = can(PERM.getDeliveryOrderApiV1AdminDeliveryOrdersOrderUuidGet);

  const table = useTable({
    defaultOrderBy: 'created_at',
    defaultOrder: 'desc',
    defaultRowsPerPage: 5,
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
  const { data, isLoading } = useSearchDeliveryOrders(params);
  // Only the count badge on the "درخواست‌ها" card reads this, so the card stays
  // and the request is skipped — the badge hides itself on a missing count.
  const { data: ordersSummary } = useDeliveryOrdersSummary(undefined, {
    query: { enabled: can(PERM.getDeliveryOrdersSummaryApiV1AdminDeliveryOrdersSummaryGet) },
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
    { id: 'created_at', label: t('request-date') },
    { id: 'delivered_at', label: t('delivery-date'), align: 'center' },
    { id: 'status_type', label: t('status'), align: 'center' },
  ];

  // Each card carries every permission the page or modal it opens depends on, so
  // the grid never offers a 403 dead-end (the routes are guarded on the same
  // perms, and the modals can't work without their lookups).
  const buttonCards = [
    {
      label: t('requests'),
      icon: <LayoutList />,
      count: ordersSummary?.pending_review,
      perms: [PERM.searchDeliveryOrdersApiV1AdminDeliveryOrdersGet],
      onclick: () => push(paths.delivery.pendingRequest),
    },
    {
      label: t('vaults'),
      icon: <Warehouse />,
      perms: [PERM.searchVaultsApiV1AdminDeliveryVaultsGet],
      onclick: () => push(paths.delivery.vaults.root),
    },
    {
      label: t('delivery-control'),
      icon: <Settings />,
      perms: [PERM.searchProductsApiV1AdminDeliveryProductsGet],
      onclick: () => push(paths.delivery.settings),
    },
    {
      label: t('create-a-bullion-sheet'),
      icon: <Sheet />,
      perms: SHEET_FLOW_PERMS,
      onclick: () => setIsGenerateSheetOpen(true),
    },
    {
      label: t('add-or-transfer-a-piece'),
      icon: <CirclePlus />,
      perms: ADD_ITEM_FLOW_PERMS,
      onclick: () => setIsAddItemOpen(true),
    },
  ].filter(({ perms }) => canAll(perms));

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
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h4">{t('in-person-delivery-dashboard')}</Typography>
        {canAny([
          PERM.searchVaultOperationsApiV1AdminDeliveryVaultsVaultUuidOperationsGet,
          PERM.searchVaultTransfersApiV1AdminDeliveryTransfersGet,
        ]) && (
          <Button
            variant="outlined"
            startIcon={<History size="15" />}
            onClick={() => push(paths.delivery.history)}
          >
            {t('history')}
          </Button>
        )}
      </Stack>
      {/* summary cards — the boxes own the vaults-summary request, so hiding
          them is what keeps that call from firing. */}
      <Can perm={PERM.getVaultsSummaryApiV1AdminDeliveryVaultsSummaryGet}>
        <SummaryBoxes />
      </Can>

      {/* button cards */}
      <Grid container spacing={2}>
        {buttonCards.map(({ icon, count, label, onclick }, index) => (
          <Grid size={{ xs: 6, sm: 4, md: 2.4 }} key={`button-card-${index}`}>
            <Paper
              sx={(theme) => ({
                py: 2,
                px: 1,
                cursor: 'pointer',
                boxShadow: theme.vars.customShadows.card,
              })}
              elevation={0}
              onClick={onclick}
            >
              <Stack
                direction="column"
                sx={{ justifyContent: 'center', alignItems: 'center', rowGap: 2 }}
              >
                {icon}
                <Stack
                  direction="row"
                  sx={{
                    alignItems: 'center',
                    justifyContent: 'center',
                    columnGap: 0.5,
                    width: '100%',
                  }}
                >
                  <Typography
                    variant="subtitle1"
                    sx={{
                      fontWeight: 'bold',
                      maxWidth: '100%',
                      textOverflow: 'ellipsis',
                    }}
                    noWrap
                  >
                    {label}
                  </Typography>
                  {!!count && (
                    <Chip
                      variant="filled"
                      color="error"
                      label={count}
                      sx={{ borderRadius: 50, height: 22 }}
                      size="small"
                    />
                  )}
                </Stack>
              </Stack>
            </Paper>
          </Grid>
        ))}
      </Grid>

      <Paper className="ss02">
        <Stack
          direction="row"
          sx={{
            justifyContent: 'space-between',
            alignItems: 'center',
            px: 2,
            py: 4,
          }}
        >
          <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
            {t('requests')}
          </Typography>
          {/* Same permission as this page's own list — kept explicit so the
              button follows the pending-requests route guard. */}
          <Can perm={PERM.searchDeliveryOrdersApiV1AdminDeliveryOrdersGet}>
            <Button
              variant="outlined"
              endIcon={<ChevronLeft strokeWidth={1} size={16} />}
              onClick={() => push(paths.delivery.pendingRequest)}
            >
              {t('view-all')}
            </Button>
          </Can>
        </Stack>

        <Form methods={methods}>
          <SearchForm />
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
                      onRowClick={
                        canReadOrder
                          ? () =>
                              setRequestModal({
                                open: true,
                                id: row.id,
                                // Only a SUBMITTED request can still be acted
                                // on — everything past it is read-only.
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

      <Can allOf={SHEET_FLOW_PERMS}>
        <GenerateSheetModal
          open={isGenerateSheetOpen}
          onClose={() => setIsGenerateSheetOpen(false)}
        />
      </Can>

      <Can allOf={ADD_ITEM_FLOW_PERMS}>
        <AddItemModal open={isAddItemOpen} onClose={() => setIsAddItemOpen(false)} />
      </Can>
    </Stack>
  );
};

export default Delivery;
