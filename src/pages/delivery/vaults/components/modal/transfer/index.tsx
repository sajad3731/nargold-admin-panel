import type { FC } from 'react';

import { ConfirmStep } from './confirm-step';
import { CreateStep } from './create-step';
import { PiecesStep } from './pieces-step';
import { useTransfer } from './use-transfer';

// ─────────────────────────────────────────────────────────────────────────────
// The transfer-between-vaults flow: three dialogs, one visible at a time,
// orchestrated by `useTransfer`. Closing any of them cancels the pending draft.
// ─────────────────────────────────────────────────────────────────────────────

interface TransferModalProps {
  open: boolean;
  onClose: () => void;
  sourceVaultId?: string;
}

export const TransferModal: FC<TransferModalProps> = ({ open, onClose, sourceVaultId }) => {
  const flow = useTransfer({ open, onClose, source_vault_id: sourceVaultId });

  return (
    <>
      <CreateStep open={open && flow.step === 'form'} flow={flow} />
      <PiecesStep open={open && flow.step === 'pieces'} flow={flow} />
      <ConfirmStep open={open && flow.step === 'confirm'} flow={flow} />
    </>
  );
};

export default TransferModal;
