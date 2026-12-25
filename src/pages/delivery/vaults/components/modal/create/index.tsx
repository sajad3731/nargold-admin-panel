import type { FC } from 'react';

import {
  Box,
  Button,
  CircularProgress,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
} from '@mui/material';

import { Dialog, type DialogProps } from '@/components/dialog';

import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { Field, Form } from '@/components/hook-form';
import { Scrollbar } from '@/components/scrollbar';

import { useVault } from '@/domains/delivery/hooks/useVault';
import { SwitchRow } from './switch-row';
import { useVaultForm } from './use-vault-form';
import { ViewDetails } from './view-details';

export type VaultModalMode = 'CREATE' | 'EDIT' | 'VIEW';

// ─────────────────────────────────────────────────────────────────────────────
// Vault (خزانه) create / edit / view modal.
//
// One component, three fixed modes (decided by the caller before opening):
//   • create → empty editable form + افزودن action
//   • edit   → same form pre-filled from the selected vault + ذخیره تغییرات
//   • view   → read-only details layout, no save
// Saving goes through create/update-vault (see use-vault-form.ts).
// ─────────────────────────────────────────────────────────────────────────────

type VaultModalProps = Omit<DialogProps, 'onClose'> & {
  mode: VaultModalMode;
  onClose: () => void;
  /** Selected vault (edit/view). When omitted the sample keeps layout visible. */
  id?: string;
};

export const VaultModal: FC<VaultModalProps> = ({ mode, onClose, id, ...dialogProps }) => {
  const { t } = useTranslate('common');

  const { data: detail, isLoading: detailLoading } = useVault(id);
  const { methods, onSubmit, isSubmitting } = useVaultForm({
    mode,
    open: !!dialogProps.open,
    detail,
    onClose,
  });

  const isView = mode === 'VIEW';
  const isEdit = mode === 'EDIT';
  // EDIT/VIEW both read the fetched vault: until it lands there is nothing to
  // show, and rendering the form early would expose an empty editable body.
  const isLoadingDetail = (isView || isEdit) && (detailLoading || !detail);

  const title = isView ? t('vault-info') : mode === 'EDIT' ? t('edit-vault') : t('add-a-new-vault');

  return (
    <Dialog fullWidth onClose={onClose} {...dialogProps}>
      <DialogTitle sx={{ m: 0, fontSize: '20px !important' }}>{title}</DialogTitle>

      {isLoadingDetail ? (
        <DialogContent dividers>
          <Stack sx={{ alignItems: 'center', justifyContent: 'center', minHeight: 240 }}>
            <CircularProgress />
          </Stack>
        </DialogContent>
      ) : isView && detail ? (
        <DialogContent dividers>
          <ViewDetails detail={detail} />
        </DialogContent>
      ) : (
        <Form methods={methods} onSubmit={onSubmit}>
          <DialogContent dividers sx={{ p: 0 }}>
            <Box sx={{ maxHeight: 720, overflow: 'auto' }}>
              <Scrollbar>
                <Stack sx={{ p: 3, rowGap: 3 }}>
                  {/* Name + logo */}
                  <Stack direction="row" sx={{ alignItems: 'center', columnGap: 2 }}>
                    {/* The PATCH body carries no logo, so the avatar is create-only. */}
                    <Field.UploadAvatar
                      name="logo"
                      disabled={isEdit}
                      sx={{ width: 80, height: 80 }}
                    />
                    <Field.Text sx={{ flex: 1 }} name="name" label={t('vault-name')} clearable />
                  </Stack>

                  <Field.Text name="code" label={t('dedicated-code')} clearable />
                  <Field.Text name="city" label={t('city')} clearable />
                  <Field.Text name="fullAddress" label={t('vault-address')} clearable />
                  <Field.Text name="representativeName" label={t('vault-manager')} clearable />
                  <Field.Text name="contactPhone" label={t('phone-number')} clearable />
                  <Field.Text name="contactLandlineNumber" label={t('landline-number')} clearable />
                  <Field.Text name="workingHours" label={t('working-hours')} clearable />

                  <SwitchRow name="isPickupEnabled" label={t('in-person-delivery')} />
                  <SwitchRow name="isShipmentEnabled" label={t('home-delivery')} />
                  <SwitchRow name="displayToUser" label={t('display-status-to-user')} />
                  <SwitchRow name="statusType" label={t('vault-activity-status')} />
                </Stack>
              </Scrollbar>
            </Box>
          </DialogContent>

          <DialogActions sx={{ justifyContent: 'end', gap: 1 }}>
            <Button type="button" variant="outlined" onClick={onClose} disabled={isSubmitting}>
              {t('cancel')}
            </Button>
            <Can
              perm={
                isEdit
                  ? PERM.updateVaultApiV1AdminDeliveryVaultsVaultUuidPatch
                  : PERM.createVaultApiV1AdminDeliveryVaultsPost
              }
            >
              <Button type="submit" variant="contained" loading={isSubmitting}>
                {isEdit ? t('save-changes') : t('add')}
              </Button>
            </Can>
          </DialogActions>
        </Form>
      )}
    </Dialog>
  );
};
