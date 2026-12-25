import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';

import { toast } from '@/components/snackbar';
import { useTranslate } from '@/locales';

import { useCreateVault } from '@/domains/delivery/hooks/useCreateVault';
import { useUpdateVault } from '@/domains/delivery/hooks/useUpdateVault';
import type { MappedVaultDetail } from '@/domains/delivery/mappers/vault-detail.mapper';
import {
  defaultValues,
  detailToFormValues,
  formToCreateBody,
  formToUpdateBody,
  type FormValues,
  getFormSchema,
} from './schema';

// ─────────────────────────────────────────────────────────────────────────────
// All form/state logic for the vault create/EDIT modal, kept out of the view.
//
// `open` re-seeds the form whenever the modal is (re)opened: 'EDIT' pre-fills it
// from the selected detail, 'create' resets it to empty. 'view' never mounts the
// form (the modal renders a read-only layout instead).
//
// API errors are not toasted here — the axios response interceptor is the single
// source of those. The catch below only keeps a failed call from closing the
// modal, so the entered values survive a retry.
// ─────────────────────────────────────────────────────────────────────────────

export function useVaultForm({
  open,
  mode,
  detail,
  onClose,
}: {
  open: boolean;
  mode: 'EDIT' | 'CREATE' | 'VIEW';
  detail?: MappedVaultDetail | undefined;
  onClose: () => void;
}) {
  const { t } = useTranslate('common');
  const { t: m } = useTranslate('messages');

  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t) as any),
    defaultValues,
    mode: 'onSubmit',
  });

  const { mutateAsync: createVault, isPending: creating } = useCreateVault();
  const { mutateAsync: updateVault, isPending: updating } = useUpdateVault();

  // Seed the form every time the modal opens: pre-filled for EDIT, empty for create.
  useEffect(() => {
    if (!open) return;
    methods.reset(mode === 'EDIT' && detail ? detailToFormValues(detail) : defaultValues);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, mode, detail]);

  // ── Submit (CREATE/EDIT) ───────────────────────────────────────────────────
  const onSubmit = async (values: FormValues) => {
    try {
      if (mode === 'EDIT') {
        if (!detail) return;
        await updateVault({ vaultUuid: detail.id, data: formToUpdateBody(values) });
        toast.success(m('delivery.vault-updated'));
      } else {
        await createVault(formToCreateBody(values));
        toast.success(m('delivery.vault-created'));
      }
      onClose();
    } catch {
      // Interceptor has already surfaced the error; keep the modal open.
    }
  };

  return {
    t,
    methods,
    isSubmitting: creating || updating,
    onSubmit: methods.handleSubmit(onSubmit),
  };
}
