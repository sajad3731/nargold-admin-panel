import type { FC, ReactNode } from 'react';

import { Trash2 } from 'lucide-react';

import {
  Box,
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';

import { Dialog } from '@/components/dialog';

import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { Scrollbar } from '@/components/scrollbar';
import { ShowCurrency } from '@/components/show-currency';
import { totalPurityEquivalentLabelKey } from '@/constants/purity';
import { fThousandSeparator } from '@/utils/number';

import type { useTransfer } from './use-transfer';

// ─────────────────────────────────────────────────────────────────────────────
// Step 3 — "تایید انتقال": the transfer summary plus its item list (each row
// removable), then dispatch.
// ─────────────────────────────────────────────────────────────────────────────

const Info: FC<{ label: string; value: ReactNode }> = ({ label, value }) => (
  <Stack sx={{ gap: 0.75 }}>
    <Typography variant="caption" sx={{ color: 'text.secondary' }} noWrap>
      {label}
    </Typography>
    <Typography variant="subtitle2" sx={{ maxWidth: '100%', textOverflow: 'ellipsis' }} noWrap>
      {value}
    </Typography>
  </Stack>
);

interface ConfirmStepProps {
  open: boolean;
  flow: ReturnType<typeof useTransfer>;
}

export const ConfirmStep: FC<ConfirmStepProps> = ({ open, flow }) => {
  const { t } = useTranslate('common');

  const {
    methods,
    detail,
    isRemovingItem,
    isDispatching,
    onRemoveItem,
    onDispatch,
    onBackToPieces,
    onDismiss,
  } = flow;

  const gram = t('gram');
  const items = detail?.items ?? [];

  // The detail DTO carries no phone; it lives only on the step-1 form.
  const { transferorName, phone } = methods.getValues();

  const metals = [...new Set(items.map(({ metal_type }) => t(`metal-types.${metal_type}`)))];

  const summary = [
    // No `?? 0`: until the transfer loads there are no figures, and an invented
    // zero reads as a real total.
    { label: t('number-of-pieces'), value: fThousandSeparator(detail?.total_pieces) ?? '-' },
    {
      label: t('total-net-weight'),
      value: <ShowCurrency value={detail?.total_net_weight_grams} currencyType={gram} />,
    },
    {
      // Labelled with the عیار only when every item shares one.
      label: t(totalPurityEquivalentLabelKey(detail?.total_purity_reference)),
      value: <ShowCurrency value={detail?.total_purity_equivalent_grams} currencyType={gram} />,
    },
    { label: t('genre'), value: metals.join('، ') || '-' },
    { label: t('contact-number'), value: phone },
    { label: t('transferor'), value: transferorName },
    // Both vaults travel on the transfer itself, names included.
    { label: t('destination-vault'), value: detail?.destination_vault.name ?? '-' },
    { label: t('source-vault'), value: detail?.source_vault.name ?? '-' },
  ];

  const COLUMNS = [
    t('identifier'),
    t('genre'),
    t('kind'),
    t('caliber'),
    t('weight'),
    t('operations'),
  ];

  return (
    <Dialog
      fullWidth
      maxWidth="lg"
      open={open}
      onClose={onDismiss}
      slotProps={{
        paper: {
          sx: { minWidth: { xs: '90%', md: 500 } },
        },
      }}
    >
      <DialogTitle sx={{ m: 0, fontSize: '20px !important' }}>{t('confirm-transfer')}</DialogTitle>

      <DialogContent>
        <Stack sx={{ gap: 2.5 }} className="ss02">
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('confirm-transfer-question')}
          </Typography>

          <Grid
            container
            spacing={2.5}
            sx={{ p: 2.5, borderRadius: 2, bgcolor: 'background.neutral' }}
          >
            {summary.map(({ label, value }) => (
              <Grid key={label} size={{ xs: 6, sm: 3 }}>
                <Info label={label} value={value} />
              </Grid>
            ))}
          </Grid>

          <Box sx={{ maxHeight: 300, overflow: 'auto', borderRadius: 2 }}>
            <Scrollbar>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    {COLUMNS.map((label) => (
                      <TableCell key={label} sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}>
                        {label}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {items.map((item) => (
                    <TableRow key={item.id} hover>
                      <TableCell>
                        <Typography variant="body2" dir="ltr" noWrap>
                          {item.serial_number}
                        </Typography>
                      </TableCell>
                      <TableCell>{t(`metal-types.${item.metal_type}`)}</TableCell>
                      <TableCell>{t(`product-form-types.${item.form_type}`)}</TableCell>
                      <TableCell>{item.karat}</TableCell>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        <ShowCurrency
                          value={item.unit_net_weight_grams}
                          currencyType={gram}
                          stackProps={{ sx: { justifyContent: 'flex-start' } }}
                        />
                      </TableCell>
                      <TableCell>
                        <Can
                          perm={
                            PERM.removeVaultTransferItemApiV1AdminDeliveryTransfersTransferUuidItemsItemUuidDelete
                          }
                        >
                          <IconButton
                            size="small"
                            aria-label={t('delete')}
                            disabled={isRemovingItem}
                            onClick={() => onRemoveItem(item)}
                          >
                            <Trash2 size={18} />
                          </IconButton>
                        </Can>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Scrollbar>
          </Box>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ justifyContent: 'end' }}>
        <Grid container spacing={1} sx={{ width: { xs: '100%', md: '50%' } }}>
          <Grid size={{ xs: 6 }}>
            <Button fullWidth type="button" variant="outlined" onClick={onBackToPieces}>
              {t('back')}
            </Button>
          </Grid>
          <Can perm={PERM.dispatchVaultTransferApiV1AdminDeliveryTransfersTransferUuidDispatchPost}>
            <Grid size={{ xs: 6 }}>
              <Button
                fullWidth
                type="button"
                variant="contained"
                disabled={!items.length || isDispatching}
                onClick={onDispatch}
                sx={{ textWrap: 'nowrap' }}
              >
                {t('confirm-and-register-transfer')}
              </Button>
            </Grid>
          </Can>
        </Grid>
      </DialogActions>
    </Dialog>
  );
};
