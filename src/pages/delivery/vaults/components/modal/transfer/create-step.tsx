import type { FC } from 'react';

import { ArrowRightLeft } from 'lucide-react';

import {
  Box,
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
} from '@mui/material';

import { Dialog } from '@/components/dialog';

import { useTranslate } from '@/locales';

import { Field, Form } from '@/components/hook-form';

import type { useTransfer } from './use-transfer';

// ─────────────────────────────────────────────────────────────────────────────
// Step 1 — the small "انتقال بین خزانه‌ها" dialog: source/destination vaults,
// transferor name, and contact number. Submitting creates the transfer record.
// ─────────────────────────────────────────────────────────────────────────────

interface CreateStepProps {
  open: boolean;
  flow: ReturnType<typeof useTransfer>;
}

export const CreateStep: FC<CreateStepProps> = ({ open, flow }) => {
  const { t } = useTranslate('common');

  const {
    methods,
    isCreating,
    onSubmitForm,
    onDismiss,
    vaultList,
    sourceVaultId,
    disableSourceVaultSelection,
  } = flow;

  // The destination list drops the source so the two can't be the same vault;
  // the source list is offered whole. Names are data, not i18n keys.
  const options = (excludeSource?: boolean) =>
    (excludeSource ? vaultList?.filter(({ value }) => value !== sourceVaultId) : vaultList)?.map(
      ({ label, value }) => (
        <MenuItem key={value} value={value}>
          {label}
        </MenuItem>
      )
    );

  return (
    <Dialog fullWidth maxWidth="xs" open={open} onClose={onDismiss}>
      <DialogTitle sx={{ m: 0, fontSize: '20px !important' }}>
        {t('transfer-between-vaults')}
      </DialogTitle>

      <Form methods={methods} onSubmit={onSubmitForm}>
        <DialogContent>
          <Stack sx={{ gap: 2, pt: 1 }}>
            <Stack direction="row" sx={{ gap: 1, alignItems: 'center' }}>
              <Field.Select
                disabled={disableSourceVaultSelection}
                name="sourceVaultId"
                label={t('source-vault')}
              >
                {options()}
              </Field.Select>
              <Box sx={{ display: 'flex', color: 'text.secondary', flexShrink: 0 }}>
                <ArrowRightLeft size={24} />
              </Box>
              <Field.Select name="destinationVaultId" label={t('destination-vault')}>
                {options(true)}
              </Field.Select>
            </Stack>

            <Field.Text name="transferorName" label={t('transferor')} />
            <Field.Text name="phone" label={t('contact-number')} dir="ltr" />
          </Stack>
        </DialogContent>

        <DialogActions sx={{ justifyContent: 'end' }}>
          <Button type="button" variant="outlined" onClick={onDismiss}>
            {t('dismiss')}
          </Button>
          <Button type="submit" variant="contained" disabled={isCreating}>
            {t('continue')}
          </Button>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
