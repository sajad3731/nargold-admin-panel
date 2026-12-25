import type {
  BodyCreateManualFiatDepositApiV1AdminFiatDepositsManualPost,
  CreateManualFiatWithdrawRestInputDTOV1,
} from '@/api/generated/api';

import { tomanToRial } from '@/utils/number';

// ----------------------------------------------------------------------------- //

export interface MappedCreateManualFiatDepositInput extends Omit<
  BodyCreateManualFiatDepositApiV1AdminFiatDepositsManualPost,
  'amount'
> {
  /** What the admin typed, in toman. */
  amount: string;
}

export const mapCreateManualFiatDepositInput = ({
  amount,
  ...input
}: MappedCreateManualFiatDepositInput): BodyCreateManualFiatDepositApiV1AdminFiatDepositsManualPost => ({
  ...input,
  // The backend keeps rial; the panel shows and collects toman everywhere.
  amount: tomanToRial(amount),
});

export interface MappedCreateManualFiatWithdrawInput extends Omit<
  CreateManualFiatWithdrawRestInputDTOV1,
  'amount'
> {
  /** What the admin typed, in toman. */
  amount: string;
}

export const mapCreateManualFiatWithdrawInput = ({
  amount,
  ...input
}: MappedCreateManualFiatWithdrawInput): CreateManualFiatWithdrawRestInputDTOV1 => ({
  ...input,
  // The backend keeps rial; the panel collects toman everywhere.
  amount: tomanToRial(amount),
});