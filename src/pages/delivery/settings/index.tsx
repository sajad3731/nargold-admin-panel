import type { TableHeadCellProps } from '@/components/table';

import { type FC } from 'react';
import { FormProvider } from 'react-hook-form';

import { Box, Paper, Stack, Tab, Table, TableBody, Tabs, Typography } from '@mui/material';

import { MetalType } from '@/api/generated/api';

import { paths } from '@/routes/paths';

import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';
import { Field, Form } from '@/components/hook-form';
import { Scrollbar } from '@/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from '@/components/table';
import { TopBox } from '@/components/top-box';

import type { SearchProductsSortColumnsType } from '@/api/generated/api';

import { SearchForm } from './components/table/search-form';
import { SettingsTableRow } from './components/table/settings-table-row';
import { useDeliverySettings } from './use-delivery-settings';

// ─────────────────────────────────────────────────────────────────────────────

const DeliverySettings: FC = () => {
  const table = useTable({
    defaultOrderBy: 'display_position',
    defaultOrder: 'asc',
    defaultRowsPerPage: 10,
  });

  const {
    t,
    isEditMode,
    onEdit,
    onCancel,
    selectedTab,
    onChangeTab,
    filterMethods,
    editMethods,
    onSubmit,
    isSaving,
    isLoading,
    rows,
    rowsCount,
    canEditProducts,
    canReadConfig,
    canEditConfig,
  } = useDeliverySettings(table);

  // The box saves through two endpoints; without either the whole screen is
  // read-only, so the edit affordance is withheld rather than disabled.
  const canEdit = canEditProducts || canEditConfig;

  // ===================== TABLE HEAD ===================== //
  // Only the columns the endpoint can sort by carry an `id`.
  const TABLE_HEAD: TableHeadCellProps<SearchProductsSortColumnsType>[] = [
    { label: t('row') },
    { label: t('kind') }, // نوع
    { id: 'nominal_weight_grams', label: t('weight') }, // وزن
    { label: t('caliber') }, // عیار
    { label: t('fee') }, // کارمزد
  ];

  return (
    <>
      <CustomBreadcrumbs
        links={[
          { name: t('in-person-delivery'), href: paths.delivery.root },
          { name: t('in-person-control') },
        ]}
        sx={{ my: 3 }}
      />

      <Form methods={editMethods} onSubmit={onSubmit}>
        <Stack sx={{ rowGap: 3 }} direction="column">
          <TopBox
            rightSection={
              <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                {t('in-person-control')}
              </Typography>
            }
            mode={isEditMode ? 'EDIT' : null}
            onCancel={onCancel}
            onEdit={canEdit ? onEdit : undefined}
            inProgress={isSaving}
          />

          {/* The edit box binds each row to a positional `settings.${index}`
              slot, so the row set has to stay put while it is open — both the
              tabs and the pager below are locked until the admin saves or
              cancels. */}
          <Box>
            <Tabs
              value={selectedTab}
              variant="fullWidth"
              scrollButtons="auto"
              sx={{ borderBottom: 0.5, borderColor: 'divider' }}
            >
              <Tab
                disabled={isEditMode}
                onClick={() => onChangeTab(MetalType.GOLD)}
                value={MetalType.GOLD}
                label={t('gold')}
              />
              <Tab
                disabled={isEditMode}
                onClick={() => onChangeTab(MetalType.SILVER)}
                value={MetalType.SILVER}
                label={t('silver')}
              />
            </Tabs>
          </Box>

          {/* تعداد قطعه در هر سفارش — the delivery-config record, saved by its own
              PATCH in the same submit. Hidden outright without the config read,
              and read-only without the config write. */}
          {canReadConfig && (
            <Paper sx={{ p: 3 }}>
              <Field.Text
                name="maxCount"
                type="number"
                label={t('number-of-pieces-per-order')}
                disabled={!isEditMode || !canEditConfig}
                fullWidth
              />
            </Paper>
          )}

          <Paper>
            {/* Filters live in their own RHF context — a provider, not a nested <form>. */}
            <FormProvider {...filterMethods}>
              <SearchForm metalType={selectedTab} disabled={isEditMode} />
            </FormProvider>

            <Scrollbar>
              <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 960 }}>
                <TableHeadCustom
                  order={table.order}
                  orderBy={table.orderBy}
                  headCells={TABLE_HEAD}
                  rowCount={rowsCount}
                  numSelected={table.selected.length}
                  // Re-ordering is another way to move a row out from under its
                  // form slot, so it is inert while the edit box is open.
                  onSort={isEditMode ? undefined : table.onSort}
                />
                <TableBody>
                  {isLoading ? (
                    <TableSkeleton rowCount={table.rowsPerPage} cellCount={TABLE_HEAD.length} />
                  ) : (
                    rows.map((row, index) => (
                      <SettingsTableRow
                        rowNumber={table.page * table.rowsPerPage + index + 1}
                        key={row.id}
                        row={row}
                        index={index}
                        disabled={!isEditMode || !canEditProducts}
                      />
                    ))
                  )}
                  <TableNoData notFound={!isLoading && !rowsCount} />
                </TableBody>
              </Table>
            </Scrollbar>

            <TablePaginationCustom
              page={table.page}
              count={rowsCount}
              rowsPerPage={table.rowsPerPage}
              disabled={isEditMode}
              onPageChange={table.onChangePage}
              onRowsPerPageChange={table.onChangeRowsPerPage}
            />
          </Paper>
        </Stack>
      </Form>
    </>
  );
};

export default DeliverySettings;
