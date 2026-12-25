import type { TableHeadCellProps } from '@/components/table';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState, type FC } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useSearchParams } from 'react-router';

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

import type { SearchPhysicalPiecesSortColumnsType } from '@/api/generated/api';
import { physicalPiecesSearchConfig } from '@/configs/search-configs';
import { useSearchPhysicalPieces } from '@/domains/delivery/hooks/useSearchPhysicalPieces';
import type { MappedSearchPhysicalPiecesInput } from '@/domains/delivery/mappers/search-physical-pieces.mapper';
import { useTableSearchParams } from '@/hooks/use-table-search-params';
import { useParams } from '@/routes/hooks';
import { type FormValues, getPiecesSchema } from './table/schema';
import { PiecesSearchForm } from './table/search-form';
import { PiecesTableRow } from './table/table-row';
import { piecesFiltersFromSearchParams, piecesFiltersToSearchParams } from './table/url-filters';

// ─────────────────────────────────────────────────────────────────────────────

const VaultPieces: FC = () => {
  // ── State ────────────────────────────────────────────────────────────────

  // ── Hooks ────────────────────────────────────────────────────────────────
  const { t } = useTranslate('common');
  // The tab is scoped to the vault in the route — `vault_uuid` is not a filter.
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const table = useTable({
    defaultOrderBy: 'created_at',
    defaultOrder: 'desc',
    defaultRowsPerPage: 10,
  });

  // The filters live in the query string so the موجودی tab can deep-link into a
  // pre-filtered view (see ./table/url-filters). Read once on mount — from here
  // on the form is the source of truth and the URL follows it.
  const [initialFilters] = useState(() => piecesFiltersFromSearchParams(searchParams));

  const piecesMethods = useForm<FormValues>({
    resolver: zodResolver(getPiecesSchema(t) as any),
    defaultValues: initialFilters,
    mode: 'onSubmit',
  });

  // ── Form → URL ───────────────────────────────────────────────────────────
  const filterValues = useWatch({ control: piecesMethods.control }) as FormValues;
  const nextSearch = piecesFiltersToSearchParams(filterValues, searchParams).toString();

  useEffect(() => {
    // `replace` — filter tweaks are not history entries; only the tab switch is.
    if (nextSearch !== searchParams.toString()) setSearchParams(nextSearch, { replace: true });
  }, [nextSearch, searchParams, setSearchParams]);

  // ── Params ───────────────────────────────────────────────────────────────
  const params = useTableSearchParams<MappedSearchPhysicalPiecesInput, FormValues>({
    control: piecesMethods.control,
    searchField: 'serial_number',
    filterFields: [
      'form_types',
      'metal_types',
      'nominal_weight_grams',
      'karat',
      'status_types',
      'intake_at_from',
      'intake_at_to',
      'exit_at_from',
      'exit_at_to',
    ],
    searchConfig: physicalPiecesSearchConfig,
    table,
  });

  // ── Data ─────────────────────────────────────────────────────────────────
  const { data, isLoading } = useSearchPhysicalPieces({ ...params, vault_uuid: id });
  const rows = data?.rows ?? [];
  const rowsLength = data?.total_count || 0;

  // `created_at` is the endpoint's only sort column, and it is what «تاریخ ورود»
  // shows — every other head cell stays inert.
  const PIECES_HEAD: TableHeadCellProps<SearchPhysicalPiecesSortColumnsType>[] = [
    { label: t('row') },
    { label: t('serial') },
    { label: t('type') },
    { label: t('genre') },
    { label: t('weight') },
    { label: t('caliber') },
    // Generic: the table mixes metals, so the عیار travels per row, not per column.
    { label: t('purity-equivalent-weight') },
    { id: 'created_at', label: t('entry-date') },
    { label: t('exit-date') },
    { label: t('status') },
  ];

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <Paper>
      <Form methods={piecesMethods}>
        <PiecesSearchForm />
      </Form>

      <Scrollbar>
        <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 960 }}>
          <TableHeadCustom
            order={table.order}
            orderBy={table.orderBy}
            headCells={PIECES_HEAD}
            rowCount={rowsLength}
            numSelected={table.selected.length}
            onSort={table.onSort}
          />
          <TableBody>
            {isLoading ? (
              <TableSkeleton rowCount={table.rowsPerPage} cellCount={PIECES_HEAD.length} />
            ) : (
              rows.map((row, index) => (
                <PiecesTableRow
                  key={row.id}
                  row={row}
                  rowNumber={table.page * table.rowsPerPage + index + 1}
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
    </Paper>
  );
};

export default VaultPieces;
