import type { FC } from 'react';
import type { TranslateFn } from '@/types/schema.types';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import z from 'zod';

import { Button, DialogActions, DialogContent, DialogTitle } from '@mui/material';

import { Dialog, type DialogProps } from '@/components/dialog';
import { toast } from '@/components/snackbar';

import { useUploadPieceIntakeSheet } from '@/domains/delivery/hooks/useUploadPieceIntakeSheet';
import { useTranslate } from '@/locales';

import { Field, Form } from '@/components/hook-form';

// ─────────────────────────────────────────────────────────────────────────────
// "Upload new sheet" (آپلود شیت جدید) dialog — takes the filled intake sheet
// (serial numbers added) and posts it to the pieces intake-sheet endpoint,
// which creates one INITIATE piece per row.
// ─────────────────────────────────────────────────────────────────────────────

const uploadSchema = (t: TranslateFn) =>
  z.object({ file: z.instanceof(File, { error: t('files-required') }) });
type UploadValues = z.infer<ReturnType<typeof uploadSchema>>;
const uploadDefaultValues = { file: undefined as unknown as File };

interface UploadSheetDialogProps extends Omit<DialogProps, 'onClose'> {
  onClose: () => void;
}

export const UploadSheetDialog: FC<UploadSheetDialogProps> = ({ onClose, ...dialogProps }) => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');

  const methods = useForm<UploadValues>({
    resolver: zodResolver(uploadSchema(t)),
    defaultValues: uploadDefaultValues,
  });

  const fileValue = methods.watch('file');

  // Start fresh on every open so a previous file doesn't linger.
  useEffect(() => {
    if (dialogProps.open) methods.reset(uploadDefaultValues);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dialogProps.open]);

  const { mutateAsync, isPending } = useUploadPieceIntakeSheet();

  const onSubmit = async ({ file }: UploadValues) => {
    try {
      const { items } = await mutateAsync(file);
      toast.success(tMessages('delivery.intake-sheet-uploaded', { count: items.length }));
      onClose();
    } catch {
      // global interceptor handles the error toast
    }
  };

  return (
    <Dialog fullWidth maxWidth="xs" onClose={onClose} {...dialogProps}>
      <DialogTitle sx={{ m: 0, fontSize: '20px !important' }}>{t('upload-new-sheet')}</DialogTitle>

      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <DialogContent>
          <Field.Upload
            name="file"
            accept={{
              'text/csv': ['.csv'],
              'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
            }}
          />
        </DialogContent>

        <DialogActions sx={{ gap: 1.5 }}>
          <Button variant="outlined" onClick={onClose}>
            {t('back')}
          </Button>
          <Button type="submit" variant="contained" loading={isPending} disabled={!fileValue}>
            {t('upload-sheet')}
          </Button>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
