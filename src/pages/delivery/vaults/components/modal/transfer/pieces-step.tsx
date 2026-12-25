import type { FC } from 'react';

import { X } from 'lucide-react';
import { useEffect, useState } from 'react';

import {
  Box,
  Button,
  Checkbox,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';

import { Dialog } from '@/components/dialog';

import { keepPreviousData } from '@tanstack/react-query';

import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { Scrollbar } from '@/components/scrollbar';
import { ShowCurrency } from '@/components/show-currency';
import { TableNoData, TablePaginationCustom, TableSkeleton, useTable } from '@/components/table';
import { totalPurityEquivalentLabelKey } from '@/constants/purity';

import { useSearchPhysicalPieces } from '@/domains/delivery/hooks/useSearchPhysicalPieces';
import { PurityEquivalent } from '@/pages/delivery/components/purity-equivalent';
import type { useTransfer } from './use-transfer';

// ─────────────────────────────────────────────────────────────────────────────
// Step 2 — "انتخاب قطعات": in-stock pieces of the source vault, searchable by
// serial, with checkbox selection and live totals in the footer.
// ─────────────────────────────────────────────────────────────────────────────

interface PiecesStepProps {
  open: boolean;
  flow: ReturnType<typeof useTransfer>;
}

export const PiecesStep: FC<PiecesStepProps> = ({ open, flow }) => {
  const { t } = useTranslate('common');

  const {
    sourceVaultId,
    selected,
    totals,
    isConfirmingSelection,
    toggleSelect,
    onConfirmSelection,
    onBackToForm,
    onDismiss,
  } = flow;

  const [search, setSearch] = useState('');
  const term = useDebouncedValue(search.trim());

  // A vault holds far more than one page of pieces, so this is paged like any
  // other list. The selection lives in the flow (keyed by serial), not in the
  // rows, so it survives paging and searching.
  const table = useTable({ defaultRowsPerPage: 10 });
  const { page, setPage, rowsPerPage } = table;

  // The step is mounted alongside the other two, so its paging has to be reset
  // explicitly: a narrowed search, a different source vault, or a fresh visit can
  // each leave the current page past the end of the results.
  useEffect(() => {
    setPage(0);
  }, [open, sourceVaultId, term, setPage]);

  const { data, isLoading } = useSearchPhysicalPieces(
    {
      vault_uuid: sourceVaultId,
      serial_number: term || undefined,
      status_types: ['IN_STOCK'],
      page,
      rowsPerPage,
    },
    {
      query: {
        enabled: open && !!sourceVaultId,
        placeholderData: keepPreviousData,
      },
    }
  );
  const rows = data?.rows ?? [];
  const totalCount = data?.total_count ?? 0;

  const gram = t('gram');

  const COLUMNS = [
    '',
    t('serial'),
    t('kind'),
    t('genre'),
    t('weight'),
    t('caliber'),
    // Generic: the list mixes metals, so the عیار travels per row, not per column.
    t('purity-equivalent-weight'),
  ];

  const totalCells = [
    { label: t('selected-pieces-count'), value: totals.count, unit: t('unit-count') },
    { label: t('total-net-weight'), value: totals.netWeight, unit: gram },
    {
      // Labelled with the عیار only while the selection is single-metal.
      label: t(totalPurityEquivalentLabelKey(totals.purityReference)),
      value: totals.purityEquivalent,
      unit: gram,
    },
  ];

  return (
    <Dialog
      fullWidth
      maxWidth={false}
      open={open}
      onClose={onDismiss}
      slotProps={{ paper: { sx: { width: 'fit-content', minWidth: { lg: 1075 } } } }}
    >
      <DialogTitle sx={{ m: 0, fontSize: '20px !important' }}>{t('select-pieces')}</DialogTitle>

      <DialogContent dividers sx={{ px: { xs: 1, sm: 2, md: 3 } }}>
        <Stack direction="row" sx={{ gap: 1.5, py: 2, alignItems: 'center' }}>
          <TextField
            fullWidth
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            label={t('search-serial-number')}
            slotProps={{
              input: {
                endAdornment: search ? (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setSearch('')}>
                      <X size={16} />
                    </IconButton>
                  </InputAdornment>
                ) : undefined,
              },
            }}
          />
        </Stack>

        <Box sx={{ maxHeight: 452, overflow: 'auto', borderRadius: 2 }}>
          <Scrollbar>
            <Table sx={{ minWidth: 900 }}>
              <TableHead>
                <TableRow>
                  {COLUMNS.map((label, index) => (
                    <TableCell key={index} sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}>
                      {label}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {isLoading ? (
                  <TableSkeleton rowCount={5} cellCount={COLUMNS.length} />
                ) : (
                  <>
                    {rows.map((piece) => {
                      const isSelected = selected.has(piece.serial_number);
                      return (
                        <TableRow
                          key={piece.id}
                          hover
                          selected={isSelected}
                          onClick={() => toggleSelect(piece)}
                          sx={{ cursor: 'pointer' }}
                        >
                          <TableCell padding="checkbox">
                            <Checkbox size="small" checked={isSelected} />
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" dir="ltr" noWrap>
                              {piece.serial_number}
                            </Typography>
                          </TableCell>
                          <TableCell>{t(`product-form-types.${piece.form_type}`)}</TableCell>
                          <TableCell>{t(`metal-types.${piece.metal_type}`)}</TableCell>
                          <TableCell sx={{ whiteSpace: 'nowrap' }}>
                            <ShowCurrency
                              value={piece.nominal_weight_grams}
                              currencyType={gram}
                              stackProps={{ sx: { justifyContent: 'flex-start' } }}
                            />
                          </TableCell>
                          <TableCell>{piece.karat}</TableCell>
                          <TableCell sx={{ whiteSpace: 'nowrap' }}>
                            <PurityEquivalent
                              grams={piece.purity_equivalent_grams}
                              reference={piece.purity_reference}
                            />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                    <TableNoData notFound={!rows.length} />
                  </>
                )}
              </TableBody>
            </Table>
          </Scrollbar>
        </Box>

        <TablePaginationCustom
          page={page}
          count={totalCount}
          rowsPerPage={rowsPerPage}
          onPageChange={table.onChangePage}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      </DialogContent>

      <DialogActions sx={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5 }}>
        <Stack direction="row" sx={{ gap: 3, alignItems: 'center' }}>
          {totalCells.map(({ label, value, unit }) => (
            <Stack key={label} direction="row" sx={{ gap: 0.5, alignItems: 'center' }}>
              <Typography variant="body2" sx={{ color: 'text.secondary' }} noWrap>
                {label}:
              </Typography>
              <ShowCurrency value={value} currencyType={unit} />
            </Stack>
          ))}
        </Stack>

        <Stack direction="row" sx={{ gap: 1.5 }}>
          <Button type="button" variant="outlined" onClick={onBackToForm}>
            {t('back')}
          </Button>
          <Can perm={PERM.addVaultTransferItemsApiV1AdminDeliveryTransfersTransferUuidItemsPost}>
            <Button
              type="button"
              variant="contained"
              disabled={!selected.size || isConfirmingSelection}
              onClick={onConfirmSelection}
            >
              {t('select-for-transfer')}
            </Button>
          </Can>
        </Stack>
      </DialogActions>
    </Dialog>
  );
};
