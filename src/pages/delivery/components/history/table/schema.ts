import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { PhysicalPieceMovementType, VaultTransferStatusType } from '@/api/generated/api';

import { getSchemaUtils, optionalField } from '@/components/hook-form';

// ============================= DELIVERY HISTORY — TABLE FILTERS ============================= //
//
// Two independent filter forms, one per tab. Field names are the search
// endpoints' own query params so `useTableSearchParams` forwards them verbatim.
//
// `vault_uuids` is the exception: the operations endpoint takes the vault in its
// path, so that field only narrows *which* vaults the container queries. It is
// rendered on the standalone (all-vaults) page and hidden in the vault-scoped
// modal, where the vault is fixed by the route.

// ── ورود و خروج ──────────────────────────────────────────────────────────────

export const getEntryExitSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    // خزانه — client-side scope, not an API param (see the note above)
    vault_uuids: z.array(z.string()).optional(),
    // نوع عملیات
    movement_types: z.array(optionalField(schemaUtils.enum(PhysicalPieceMovementType))).optional(),
  });
};

export type EntryExitFormValues = z.infer<ReturnType<typeof getEntryExitSchema>>;

export const entryExitDefaultValues: EntryExitFormValues = {
  vault_uuids: [],
  movement_types: [],
};

// ── انتقال ───────────────────────────────────────────────────────────────────

export const getTransferSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    // جستجو (نام انتقال دهنده)
    search: z.string().optional(),
    // وضعیت
    status_types: z.array(optionalField(schemaUtils.enum(VaultTransferStatusType))).optional(),
    // خزانه مبدا
    source_vault_uuid: z.string().optional(),
    // خزانه مقصد
    destination_vault_uuid: z.string().optional(),
  });
};

export type TransferFormValues = z.infer<ReturnType<typeof getTransferSchema>>;

export const transferDefaultValues: TransferFormValues = {
  search: '',
  status_types: [],
  source_vault_uuid: '',
  destination_vault_uuid: '',
};
