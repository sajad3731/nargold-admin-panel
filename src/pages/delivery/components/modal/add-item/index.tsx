import type { FC } from 'react';

import { ScanLine, X } from 'lucide-react';

import {
  Box,
  Button,
  Checkbox,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';

import { Dialog } from '@/components/dialog';

import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { Field, Form } from '@/components/hook-form';
import { Scrollbar } from '@/components/scrollbar';
import { ShowCurrency } from '@/components/show-currency';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
} from '@/components/table';

import { PurityEquivalent } from '../../purity-equivalent';
import { GenerateSheetModal } from '../generate-sheet';
import { SHEET_FLOW_PERMS } from '../generate-sheet/permissions';
import { EmptyState } from './empty-state';
import { ScanBoxDialog } from './scan';
import { useAddItem } from './use-add-item';

// ─────────────────────────────────────────────────────────────────────────────
// "افزودن قطعه جدید" — pick freshly minted (INITIATE) pieces and move them into
// a vault in one go. Opened from the delivery dashboard's action cards.
//
// The scan button is the bulk path: it opens the QR scanner, which reads a
// whole box of pieces off its label and vaults them into the same destination.
// ─────────────────────────────────────────────────────────────────────────────

interface AddItemModalProps {
  open: boolean;
  onClose: () => void;
}

export const AddItemModal: FC<AddItemModalProps> = ({ open, onClose }) => {
  const { t } = useTranslate('common');

  const {
    methods,
    table,
    totalCount,
    vaultId,
    rows,
    vaults,
    isLoading,
    isEmpty,
    search,
    setSearch,
    selected,
    selectedOnPage,
    toggleSelect,
    toggleSelectAll,
    isAssigning,
    onSubmit,
    isSheetOpen,
    onCreateSheet,
    onCloseSheet,
    isScanOpen,
    onScan,
    onCloseScan,
    onScanDone,
  } = useAddItem({ open, onClose });

  const gram = t('gram');

  // No leading cell for the checkbox — `TableHeadCustom` renders that column
  // itself whenever `onSelectAllRows` is passed.
  const TABLE_HEAD = [
    { label: t('serial') },
    { label: t('kind') },
    { label: t('genre') },
    { label: t('weight') },
    { label: t('caliber') },
    // Generic: the list mixes metals, so the عیار travels per row, not per column.
    { label: t('purity-equivalent-weight') },
  ];

  return (
    <>
      <Dialog
        fullWidth
        maxWidth={false}
        open={open}
        onClose={onClose}
        slotProps={{ paper: { sx: { width: 'fit-content', minWidth: { xs: '90%', md: 700 } } } }}
        className="ss02"
      >
        <DialogTitle sx={{ m: 0, fontSize: '20px !important' }}>{t('add-new-piece')}</DialogTitle>

        <Form methods={methods} onSubmit={onSubmit}>
          <DialogContent dividers sx={{ px: { xs: 1, sm: 2, md: 3 } }}>
            {isEmpty ? (
              <EmptyState onCreateSheet={onCreateSheet} />
            ) : (
              <>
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
                  {/* Scanning a box takes the pieces in *and* vaults them, so
                      both endpoints are required. */}
                  <Can
                    allOf={[
                      PERM.bulkIntakePiecesApiV1AdminDeliveryPiecesBulkPost,
                      PERM.bulkAssignInitiatePiecesToVaultApiV1AdminDeliveryPiecesAssignVaultPost,
                    ]}
                  >
                    <Button
                      type="button"
                      variant="outlined"
                      startIcon={<ScanLine size={18} />}
                      sx={{ flexShrink: 0, height: 48 }}
                      onClick={onScan}
                    >
                      {t('scan')}
                    </Button>
                  </Can>
                </Stack>

                <Box
                  sx={{
                    borderRadius: 2,
                    overflow: 'hidden',
                  }}
                >
                  <Scrollbar>
                    <Table sx={{ minWidth: 700, maxHeight: '90vh' }}>
                      <TableHeadCustom
                        headCells={TABLE_HEAD}
                        rowCount={rows.length}
                        numSelected={selectedOnPage}
                        onSelectAllRows={toggleSelectAll}
                      />
                      <TableBody>
                        {isLoading ? (
                          <TableSkeleton rowCount={5} cellCount={TABLE_HEAD.length + 1} />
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
                                  <TableCell>
                                    <Typography variant="body2" dir="ltr" noWrap>
                                      {t(`product-form-types.${piece.form_type}`)}
                                    </Typography>
                                  </TableCell>
                                  <TableCell>
                                    <Typography variant="body2" dir="ltr" noWrap>
                                      {t(`metal-types.${piece.metal_type}`)}
                                    </Typography>
                                  </TableCell>
                                  <TableCell sx={{ whiteSpace: 'nowrap' }}>
                                    <ShowCurrency
                                      value={piece.nominal_weight_grams}
                                      currencyType={gram}
                                      stackProps={{ sx: { justifyContent: 'flex-start' } }}
                                    />
                                  </TableCell>
                                  <TableCell>
                                    <Typography variant="body2" dir="ltr" noWrap>
                                      {piece.karat}
                                    </Typography>
                                  </TableCell>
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
                  page={table.page}
                  count={totalCount}
                  rowsPerPage={table.rowsPerPage}
                  onPageChange={table.onChangePage}
                  onRowsPerPageChange={table.onChangeRowsPerPage}
                />

                <Box sx={{ pt: 2.5 }}>
                  <Field.Select name="vaultId" label={t('vault')}>
                    {vaults.map(({ id, name }) => (
                      <MenuItem key={id} value={id}>
                        {name}
                      </MenuItem>
                    ))}
                  </Field.Select>
                </Box>
              </>
            )}
          </DialogContent>

          <DialogActions sx={{ justifyContent: 'end', flexWrap: 'wrap', gap: 1.5 }}>
            <Stack direction="row" sx={{ gap: 1.5 }}>
              <Button type="button" variant="outlined" onClick={onClose}>
                {t('back')}
              </Button>
              {!isEmpty && (
                <Can
                  perm={PERM.bulkAssignInitiatePiecesToVaultApiV1AdminDeliveryPiecesAssignVaultPost}
                >
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={!selected.size || isAssigning}
                  >
                    {t('register-and-add')}
                  </Button>
                </Can>
              )}
            </Stack>
          </DialogActions>
        </Form>
      </Dialog>

      {/* Reached from the empty state's CTA, which carries the same guard — kept
          here too so the modal can never mount without its own flow's perms. */}
      <Can allOf={SHEET_FLOW_PERMS}>
        <GenerateSheetModal open={isSheetOpen} onClose={onCloseSheet} />
      </Can>

      <ScanBoxDialog
        open={isScanOpen}
        vaultId={vaultId}
        onClose={onCloseScan}
        onDone={onScanDone}
      />
    </>
  );
};

export default AddItemModal;
