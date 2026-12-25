import type { FC } from 'react';

import { Plus, Upload } from 'lucide-react';

import {
  Box,
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';

import { Dialog, type DialogProps } from '@/components/dialog';

import { useTranslate } from '@/locales';

import { Form } from '@/components/hook-form';
import { Scrollbar } from '@/components/scrollbar';
import { ShowCurrency } from '@/components/show-currency';

import { totalPurityEquivalentLabelKey } from '@/constants/purity';

import { DownloadSheetDialog } from './download-sheet-dialog';
import { ProductRow } from './product-row';
import { UploadSheetDialog } from './upload-sheet-dialog';
import { useGenerateSheet } from './use-generate-sheet';

// ─────────────────────────────────────────────────────────────────────────────
// "Create bullion strike sheet" (ایجاد شیت ضرب شمش) modal.
//
// The admin lists products (each a form type/metal/weight/karat + a count),
// then generates a sheet, which opens the DownloadSheetDialog. The sheet is
// built in the browser (see ./intake-sheet) — it is the input to the intake-sheet
// upload rather than a resource the backend hands out. The upload action closes
// the loop: UploadSheetDialog posts the filled sheet back to the pieces
// intake-sheet endpoint.
// ─────────────────────────────────────────────────────────────────────────────

type GenerateSheetModalProps = Omit<DialogProps, 'onClose'> & {
  onClose: () => void;
};

export const GenerateSheetModal: FC<GenerateSheetModalProps> = ({ onClose, ...dialogProps }) => {
  const { t } = useTranslate('common');

  const {
    methods,
    fields,
    weightOptions,
    onSubmit,
    addProduct,
    removeProduct,
    totals,
    download,
    upload,
  } = useGenerateSheet(!!dialogProps.open);

  const totalCells = [
    { label: t('number-of-pieces'), value: totals.piecesCount, unit: t('unit-count') },
    { label: t('total-net-weight'), value: totals.netWeight, unit: t('gram') },
    {
      // Labelled with the عیار only while the sheet is single-metal.
      label: t(totalPurityEquivalentLabelKey(totals.purityReference)),
      value: totals.purityEquivalent,
      unit: t('gram'),
    },
  ];

  const COLUMNS = [
    t('row'),
    t('kind'),
    t('genre'),
    t('weight'),
    t('caliber'),
    t('count'),
    t('operations'),
  ];

  return (
    <>
      <Dialog
        fullWidth
        maxWidth="lg"
        onClose={onClose}
        // The theme pins every Dialog's Paper to a fixed width (sm: 480), which
        // would crop this wide table. Override it so the modal fills the screen
        // (minus a small gutter) on larger displays.
        slotProps={{ paper: { sx: {} } }}
        {...dialogProps}
      >
        <DialogTitle sx={{ m: 0, fontSize: '20px !important' }}>
          {t('create-a-bullion-sheet')}
        </DialogTitle>

        <Form methods={methods} onSubmit={onSubmit}>
          <DialogContent dividers sx={{ p: 0 }}>
            <Box sx={{ minHeight: 400, maxHeight: 600, overflow: 'auto' }}>
              <Scrollbar>
                <Table sx={{ minWidth: 900 }}>
                  <TableHead>
                    <TableRow>
                      {COLUMNS.map((label) => (
                        <TableCell
                          key={label}
                          sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}
                        >
                          {label}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {fields.map((field, index) => (
                      <ProductRow
                        key={field.id}
                        index={index}
                        weightOptions={weightOptions}
                        disableRemove={fields.length === 1}
                        onRemove={() => removeProduct(index)}
                      />
                    ))}
                  </TableBody>
                </Table>
              </Scrollbar>

              {/* افزودن محصول */}
              <Stack
                sx={{
                  alignItems: 'center',
                  py: 2.5,
                  borderTop: '1px dashed',
                  borderColor: 'divider',
                }}
              >
                <Button
                  type="button"
                  variant="text"
                  startIcon={<Plus size={18} />}
                  onClick={addProduct}
                >
                  {t('add-product')}
                </Button>
              </Stack>
            </Box>
            {/* Totals footer */}
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              sx={{
                justifyContent: 'space-between',
                gap: 1,
                px: 3,
                py: 2,
                mt: 'auto',
                bgcolor: 'background.neutral',
              }}
            >
              {totalCells.map(({ label, value, unit }) => (
                <Stack key={label} direction="row" sx={{ gap: 0.5, alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary" noWrap>
                    {label}:
                  </Typography>
                  <ShowCurrency value={value} currencyType={unit} />
                </Stack>
              ))}
            </Stack>
          </DialogContent>

          <DialogActions>
            <Grid container spacing={1} sx={{ width: { xs: '100%', sm: 'fit-content' } }}>
              <Grid size={{ xs: 12, sm: 'auto' }} sx={{ textAlign: 'center' }}>
                <Button fullWidth type="button" variant="outlined" onClick={onClose}>
                  {t('back')}
                </Button>
              </Grid>
              <Grid size={{ xs: 12, sm: 'auto' }} sx={{ textAlign: 'center' }}>
                <Button
                  fullWidth
                  type="button"
                  variant="outlined"
                  startIcon={<Upload size={18} />}
                  onClick={upload.onOpen}
                  sx={{ textWrap: 'nowrap' }}
                >
                  {t('upload-new-sheet')}
                </Button>
              </Grid>
              <Grid size={{ xs: 12, sm: 'auto' }} sx={{ textAlign: 'center' }}>
                <Button fullWidth type="submit" variant="contained">
                  {t('generate-sheet')}
                </Button>
              </Grid>
            </Grid>
          </DialogActions>
        </Form>
      </Dialog>

      <DownloadSheetDialog
        open={download.open}
        onClose={download.onClose}
        onDownload={download.onDownload}
      />

      <UploadSheetDialog open={upload.open} onClose={upload.onClose} />
    </>
  );
};

export default GenerateSheetModal;
