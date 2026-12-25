import type {
  CurrencyMeta,
  OTCProviderInventoryConfigOutputDTOV1,
  SearchOtcProviderInventoryConfigsApiV1AdminOtcProviderInventoryConfigsGetParams,
} from '@/api/generated/api';

import { tablePageCorrection } from '@/utils/table';

import { formatAmountByCurrency, percent } from '@/utils/number';
import { type InventoryEnforcementMode } from '@/types/inventory-movement.types';

export interface MappedSearchInventoryConfigsInput {
  page?: number;
  rowsPerPage?: number;
  providerName?: string | null;
  currencyType?: string | null;
  includeArchived?: boolean;
}

export const mapSearchInventoryConfigsInput = (
  input: MappedSearchInventoryConfigsInput
): SearchOtcProviderInventoryConfigsApiV1AdminOtcProviderInventoryConfigsGetParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  provider_name: input.providerName ?? null,
  currency_type: input.currencyType ?? null,
  include_archived: input.includeArchived,
});

export interface MappedInventoryConfig {
  id: string;
  providerName: string;
  currencyType: string;
  desiredBalance: string;
  trackMovements: boolean;
  enforcementMode: InventoryEnforcementMode;
  warnDeviationPercent: string | null;
  alertDeviationPercent: string | null;
  isArchived: boolean;
  originUuid: string | null;
  createdAt: string;
  updatedAt: string;
  createdByAdmin: string | null;
  updatedByAdmin: string | null;
  currencyMeta: CurrencyMeta | null;
}

export const mapInventoryConfig = (
  row: OTCProviderInventoryConfigOutputDTOV1
): MappedInventoryConfig => ({
  id: row.otc_provider_inventory_config_uuid,
  providerName: row.provider_name,
  currencyType: row.currency_type,
  // Keyed by the always-present currency code: with a null meta the IRR conversion
  // would silently drop, and the edit form (which sends toman → rial) would then
  // save the loaded rial figure ×10.
  desiredBalance: formatAmountByCurrency(row.desired_balance, row.currency_type, row.currency_meta),
  trackMovements: row.track_movements,
  enforcementMode: row.enforcement_mode as InventoryEnforcementMode,
  warnDeviationPercent:
    row.warn_deviation_percent == null
      ? null
      : percent(row.warn_deviation_percent, undefined, true),
  alertDeviationPercent:
    row.alert_deviation_percent == null
      ? null
      : percent(row.alert_deviation_percent, undefined, true),
  isArchived: row.is_archived,
  originUuid: row.origin_uuid,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  createdByAdmin: row.created_by_admin,
  updatedByAdmin: row.updated_by_admin,
  currencyMeta: row.currency_meta,
});
