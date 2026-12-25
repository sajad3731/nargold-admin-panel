import type { FC } from 'react';

import { CircleX } from 'lucide-react';

import {
  Box,
  Button,
  CircularProgress,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  useTheme,
} from '@mui/material';

import { Dialog, type DialogProps } from '@/components/dialog';

import { useTranslate } from '@/locales';

import { useRoles } from '@/auth/context/use-roles';
import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { Form } from '@/components/hook-form';
import { Scrollbar } from '@/components/scrollbar';
import { purityEquivalentLabelKey } from '@/constants/purity';

import { useDeliveryOrder } from '@/domains/delivery/hooks/useDeliveryOrder';
import type { DeliveryRequestMode } from '@/pages/delivery';
import { OtpModal } from '../otp';
import { RejectModal } from '../reject';
import { DetailsSection } from './details-section';
import { PieceRow } from './piece-row';
import { useRequest } from './use-request';

type RequestModalProps = Omit<DialogProps, 'onClose'> & {
  mode: DeliveryRequestMode;
  onClose: () => void;
  /** Selected row id — the order the detail is fetched by. */
  requestId?: string;
};

export const RequestModal: FC<RequestModalProps> = ({
  mode,
  onClose,
  requestId,
  ...dialogProps
}) => {
  const { t } = useTranslate('common');
  const theme = useTheme();
  const { can } = useRoles();

  // Changing a serial the order already had assigned means unassigning the old
  // piece first, so without that permission those rows stay read-only — the
  // empty ones are still fillable.
  const canUnassign = can(
    PERM.unassignDeliveryOrderPiecesApiV1AdminDeliveryOrdersOrderUuidUnassignPost
  );

  const { data: detail, isLoading: detailLoading } = useDeliveryOrder(requestId);

  const {
    methods,
    editable,
    step,
    otp,
    rows,
    allSerials,
    isSubmitting,
    isConfirmingOtp,
    isResendingOtp,
    isRejecting,
    onSubmit,
    onConfirmOtp,
    onResendOtp,
    onReject,
    onConfirmReject,
    onBackToForm,
    closeAll,
  } = useRequest({
    open: !!dialogProps.open,
    mode,
    detail,
    onClose,
  });

  const COLUMNS = [
    t('row'),
    t('kind'),
    t('genre'),
    t('weight'),
    t('caliber'),
    // An order is single-metal, so the عیار is known for the whole column —
    // «معادل عیار ۷۵۰» for gold, «معادل عیار ۹۹۹» for silver.
    t(purityEquivalentLabelKey(detail?.purity_reference)),
    t('assignment-status'),
    t('serial'),
  ];

  const requestDialog = (
    <Dialog
      fullWidth
      maxWidth={false}
      onClose={onClose}
      slotProps={{ paper: { sx: { width: 'fit-content', minWidth: { lg: 1100 } } } }}
      {...dialogProps}
      // The OTP / reject dialogs replace this one rather than stacking over it.
      open={!!dialogProps.open && step === 'form'}
    >
      <DialogTitle sx={{ m: 0, fontSize: '20px !important' }}>{t('request-details')}</DialogTitle>

      <Form methods={methods} onSubmit={onSubmit}>
        <DialogContent dividers sx={{ px: { xs: 1, sm: 2, md: 3 } }}>
          {detailLoading || !detail ? (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minWidth: 900,
              }}
            >
              <CircularProgress />
            </Box>
          ) : (
            <>
              <Box sx={{ mb: 3 }}>
                <DetailsSection detail={detail} />
              </Box>

              <Box sx={{ maxHeight: 360, overflow: 'auto', borderRadius: 2 }}>
                <Scrollbar>
                  <Table>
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
                      {/* A row whose piece has not caught up with the field
                          array (one render, mid-refetch) has nothing to show
                          yet — skipped rather than rendered half-empty. */}
                      {rows.map(({ field, piece, index }) =>
                        piece ? (
                          <PieceRow
                            key={field.id}
                            index={index}
                            piece={piece}
                            disabled={!editable || (!!piece.serial_number && !canUnassign)}
                            orderId={detail.id}
                            allSerials={allSerials}
                          />
                        ) : null
                      )}
                    </TableBody>
                  </Table>
                </Scrollbar>
              </Box>
            </>
          )}
        </DialogContent>

        <DialogActions>
          <Grid
            container
            spacing={1.5}
            sx={{ width: '100%', justifyContent: editable ? 'space-between' : 'end' }}
          >
            {editable && (
              <Can perm={PERM.rejectDeliveryOrderApiV1AdminDeliveryOrdersOrderUuidRejectPost}>
                <Grid size={{ xs: 6, sm: 3, md: 2, lg: 1.5 }}>
                  <Button
                    fullWidth
                    type="button"
                    variant="outlined"
                    color="error"
                    onClick={onReject}
                    startIcon={<CircleX color={theme.palette.error.main} size={16} />}
                  >
                    {t('reject-request')}
                  </Button>
                </Grid>
              </Can>
            )}
            <Grid
              sx={{ display: { xs: 'none', md: 'inline-grid' } }}
              size={{ xs: 0, sm: 0, md: 4, lg: 6.6 }}
            />
            <Grid size={{ xs: 6, sm: 3, md: 2, lg: 1.3 }}>
              <Button fullWidth type="button" variant="outlined" onClick={onClose}>
                {t('back')}
              </Button>
            </Grid>
            {editable && (
              // تحویل is one chain: assign the serials, issue the OTP, hand over.
              <Can
                allOf={[
                  PERM.assignDeliveryOrderItemPiecesApiV1AdminDeliveryOrdersOrderUuidAssignPost,
                  PERM.issueDeliveryOrderOtpApiV1AdminDeliveryOrdersOrderUuidOtpPost,
                  PERM.handoverDeliveryOrderApiV1AdminDeliveryOrdersOrderUuidHandoverPost,
                ]}
              >
                <Grid size={{ xs: 6, sm: 3, md: 2, lg: 1.3 }}>
                  <Button fullWidth type="submit" variant="contained" disabled={isSubmitting}>
                    {t('deliver')}
                  </Button>
                </Grid>
              </Can>
            )}
          </Grid>
        </DialogActions>
      </Form>
    </Dialog>
  );

  return (
    <>
      {requestDialog}

      {otp && (
        <OtpModal
          open={!!dialogProps.open && step === 'otp'}
          phone={detail?.user.phone_number}
          nonce={otp.nonce}
          expiresIn={otp.expiresIn}
          isSubmitting={isConfirmingOtp}
          isResending={isResendingOtp}
          onResend={onResendOtp}
          onSubmit={onConfirmOtp}
          onClose={closeAll}
        />
      )}

      <RejectModal
        open={!!dialogProps.open && step === 'reject'}
        detail={detail}
        isSubmitting={isRejecting}
        onSubmit={onConfirmReject}
        onClose={onBackToForm}
      />
    </>
  );
};

export default RequestModal;
