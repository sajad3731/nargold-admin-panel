import type {
  CreateOTCProviderInventoryConfigRestInputDTOV1,
  CurrencyType,
  UpdateOTCProviderInventoryConfigRestInputDTOV1,
} from '@/api/generated/api';

import { percent, toRialByCurrency } from '@/utils/number';

import { type InventoryEnforcementMode } from '@/types/inventory-movement.types';

/** An emptied threshold field clears the threshold; the form holds a percent, the API a rate. */
const threshold = (value: number | string | null | undefined) =>
  value === '' || value == null ? null : percent(value);

export interface MappedCreateInventoryConfigInput {
  providerName: string;
  currencyType: CurrencyType;
  desiredBalance: number | string;
  trackMovements?: boolean;
  enforcementMode?: InventoryEnforcementMode;
  warnDeviationPercent?: number | string | null;
  alertDeviationPercent?: number | string | null;
}

export const mapCreateInventoryConfigInput = (
  input: MappedCreateInventoryConfigInput
): CreateOTCProviderInventoryConfigRestInputDTOV1 => ({
  provider_name: input.providerName,
  currency_type: input.currencyType,
  // `desired_balance` follows the config currency → toman→rial only for IRR.
  desired_balance: toRialByCurrency(input.desiredBalance, input.currencyType),
  track_movements: input.trackMovements,
  enforcement_mode: input.enforcementMode,
  warn_deviation_percent: threshold(input.warnDeviationPercent),
  alert_deviation_percent: threshold(input.alertDeviationPercent),
});

export interface MappedUpdateInventoryConfigInput {
  currencyType: string;
  desiredBalance: number | string;
  trackMovements?: boolean | null;
  enforcementMode?: InventoryEnforcementMode | null;
  warnDeviationPercent?: number | string | null;
  alertDeviationPercent?: number | string | null;
}

export const mapUpdateInventoryConfigInput = (
  input: MappedUpdateInventoryConfigInput
): UpdateOTCProviderInventoryConfigRestInputDTOV1 => ({
  // `desired_balance` follows the config currency → toman→rial only for IRR.
  desired_balance: toRialByCurrency(input.desiredBalance, input.currencyType),
  track_movements: input.trackMovements ?? null,
  enforcement_mode: input.enforcementMode ?? null,
  warn_deviation_percent: threshold(input.warnDeviationPercent),
  alert_deviation_percent: threshold(input.alertDeviationPercent),
});
