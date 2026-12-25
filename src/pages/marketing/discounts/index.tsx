import type { TableHeadCellProps } from '@/components/table';

import { zodResolver } from '@hookform/resolvers/zod';
import { CirclePlus } from 'lucide-react';
import { useState, type FC } from 'react';
import { useForm } from 'react-hook-form';

import { Button, Paper, Stack, Table, TableBody, Typography } from '@mui/material';

import { useTableSearchParams } from '@/hooks/use-table-search-params';

import { discountsSearchConfig } from '@/configs/search-configs';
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

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { useSearchDiscounts } from '@/domains/discounts/hooks/useSearchDiscounts';
import type {
  MappedSearchDiscounts,
  MappedSearchDiscountsInput,
} from '@/domains/discounts/mappers/search-discounts.mapper';
import { CreateDiscountModal } from './components/modal';
import { DiscountsTableRow } from './components/table/discounts-table-row';
import { SearchForm } from './components/table/search-form';
import type { FormValues } from './schema';
import { defaultValues, getFormSchema } from './schema';

// ─────────────────────────────────────────────────────────────────────────────

const Discounts: FC = () => {
  // ── State ────────────────────────────────────────────────────────────────
  const [modalState, setModalState] = useState<'CREATE' | 'EDIT' | null>(null);
  const [selectedRow, setSelectedRow] = useState<string | null>(null);

  // ── Hooks ────────────────────────────────────────────────────────────────
  const { t } = useTranslate('common');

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
  const params = useTableSearchParams<MappedSearchDiscountsInput, FormValues>({
    control: methods.control,
    searchField: 'search',
    filterFields: ['discount_type', 'is_active'],
    searchConfig: discountsSearchConfig,
    table,
  });

  // ── Data ─────────────────────────────────────────────────────────────────
  const { data, isFetching } = useSearchDiscounts(params);
  const rows = data?.rows ?? [];

  // ── Table head ───────────────────────────────────────────────────────────
  const TABLE_HEAD: TableHeadCellProps<keyof MappedSearchDiscounts>[] = [
    { label: t('row') },
    { label: t('code'), id: 'code' },
    { label: t('creation-date'), id: 'created_at' },
    { label: t('end-date') },
    { label: t('usage-frequency'), align: 'center' },
    { label: t('buy-or-sell'), align: 'center' },
    { label: t('discount-percentage'), align: 'center' },
    { label: t('users'), align: 'center' },
    { label: t('status'), align: 'center' },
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
      <Stack
        direction="row"
        sx={{
          width: '100%',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Typography variant="h4">{t('discount-codes')}</Typography>
        <Can perm={PERM.createOtcDiscountApiV1AdminOtcDiscountsPost}>
          <Button
            variant="outlined"
            startIcon={<CirclePlus strokeWidth={1} size={16} />}
            onClick={() => {
              setSelectedRow(null);
              setModalState('CREATE');
            }}
          >
            {t('new-discount-code')}
          </Button>
        </Can>
      </Stack>
      <Paper className="ss02">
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
              onSort={() => table.onSort('createdAt')}
            />
            <TableBody>
              {isFetching ? (
                <TableSkeleton rowCount={table.rowsPerPage} cellCount={TABLE_HEAD.length} />
              ) : (
                <>
                  {rows.map((row, index) => (
                    <DiscountsTableRow
                      key={row.id}
                      row={row}
                      rowNumber={table.page * table.rowsPerPage + index + 1}
                      onRowClick={() => {
                        setSelectedRow(row.id);
                        setModalState('EDIT');
                      }}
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
          count={data?.total ?? 0}
          rowsPerPage={table.rowsPerPage}
          onPageChange={table.onChangePage}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      </Paper>

      <CreateDiscountModal
        open={modalState !== null}
        discountId={modalState === 'EDIT' ? selectedRow : null}
        onClose={() => setModalState(null)}
      />
    </Stack>
  );
};

export default Discounts;
