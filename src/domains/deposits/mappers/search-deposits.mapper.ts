import type { SortDirection } from '@mui/material';
import type {
  BankType,
  UserDTOV1,
  DepositType,
  BankAccountDTOV1,
  FiatDepositStatusType,
  FiatDepositOutputDTOV1,
  SearchFiatDepositsSortColumnsType,
  SearchFiatDepositsApiV1AdminFiatDepositsGetParams,
} from '@/api/generated/api';

import type { DateInput } from '@/utils/date';

import { toApiDateTime } from '@/utils/date';
import { rialToToman, addPhoneCountryPrefix, subtractDecimalStrings } from '@/utils/number';
import { sortOrderCorrection, tablePageCorrection } from '@/utils/table';

// ----------------------------------------------------------------------------- //

const orderByMapper: Partial<
  Record<keyof MappedSearchDeposits, SearchFiatDepositsSortColumnsType>
> = {
  amount: 'amount',
  createdAt: 'created_at',
  updatedAt: 'updated_at',
};

export interface MappedSearchDepositsInput {
  page?: number;
  rowsPerPage?: number;
  orderBy?: 'amount' | 'createdAt' | 'updatedAt';
  order?: SortDirection;
  userId?: string | null;
  status?: FiatDepositStatusType | null;
  type?: DepositType | null;
  /** Whatever the range picker holds — a dayjs, a Date, or nothing at all. */
  from?: DateInput;
  to?: DateInput;
  fullName?: string | null;
  phone?: string | null;
  nationalCode?: string | null;
  bank?: BankType | null;
  cardNumber?: string | null;
  sheba?: string | null;
  accountNumber?: string | null;
}

export const mapSearchDepositsInput = (
  input: MappedSearchDepositsInput
): SearchFiatDepositsApiV1AdminFiatDepositsGetParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  sort_column: input.orderBy ? orderByMapper[input.orderBy] : undefined,
  sort_order: input.order !== undefined ? sortOrderCorrection(input.order) : undefined,
  user_uuid: input.userId,
  full_name: input.fullName,
  phone_number: addPhoneCountryPrefix(input.phone),
  national_code: input.nationalCode,
  bank_type: input.bank,
  card_number: input.cardNumber,
  sheba_number: input.sheba,
  account_number: input.accountNumber,
  deposit_status_type: input.status,
  deposit_types: input.type ? [input.type] : undefined,
  // Both ends are inclusive and the picker only offers whole days, so the range
  // runs from midnight of the first day to the last moment of the last.
  date_from: toApiDateTime(input.from, 'start'),
  date_to: toApiDateTime(input.to, 'end'),
});

// ----------------------------------------------------------------------------- //

export interface MappedSearchDeposits {
  id: string;
  userId: string;
  user: UserDTOV1;
  userAccountId: string;
  /** Absent on IPG deposits — the money came through a gateway, not a bank account. */
  userBankAccountId?: string | null;
  userBankAccount?: BankAccountDTOV1 | null;
  platformBankAccountConfigId?: string | null;
  receiptFileId?: string | null;
  receiptFileUrl?: string | null;
  amount: string;
  serviceFee?: string | null;
  /** What actually lands in the wallet — `amount` less `serviceFee`, in toman. */
  finalDeposit: string | null;
  paymentServiceFee: string | null;
  bankTransactionId: string | null;
  paymentServiceTransactionId: string | null;
  status: FiatDepositStatusType;
  type: DepositType;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  createdByAdmin: string | null;
  updatedByAdmin: string | null;
}

export const mapSearchDeposits = (deposit: FiatDepositOutputDTOV1): MappedSearchDeposits => ({
  id: deposit.fiat_deposit_uuid,
  userId: deposit.user_uuid,
  user: deposit.user,
  userAccountId: deposit.user_account_uuid,
  userBankAccountId: deposit.user_bank_account_uuid,
  userBankAccount: deposit.user_bank_account,
  platformBankAccountConfigId: deposit.platform_bank_account_config_uuid,
  receiptFileId: deposit.receipt_file_uuid,
  receiptFileUrl: deposit.receipt_file_url,
  amount: rialToToman(deposit.amount),
  serviceFee: rialToToman(deposit.service_fee),
  finalDeposit: subtractDecimalStrings(
    rialToToman(deposit.amount),
    rialToToman(deposit.service_fee)
  ),
  paymentServiceFee: rialToToman(deposit.payment_service_fee),
  bankTransactionId: deposit.bank_transaction_id,
  paymentServiceTransactionId: deposit.payment_service_transaction_id,
  status: deposit.deposit_status_type,
  type: deposit.deposit_type,
  isDeleted: deposit.is_deleted,
  createdAt: deposit.created_at,
  updatedAt: deposit.updated_at,
  createdByAdmin: deposit.created_by_admin,
  updatedByAdmin: deposit.updated_by_admin,
});
