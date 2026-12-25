import { PERM } from '@/auth/permissions.generated';

// ─────────────────────────────────────────────────────────────────────────────
// Every permission the transfer wizard needs to reach its end.
//
// The wizard is a flow, not a surface: step 1 creates a real PENDING transfer
// record, step 2 attaches pieces to it, step 3 dispatches it. An admin who can
// only do part of that does not get a partly useful screen — they get a draft
// transfer stranded in the database with source-vault pieces attached to it. So
// the entry points (the «انتقال بین خزانه‌ها» buttons and the modal itself) are
// guarded on the whole chain with `allOf`, and the per-step buttons keep their
// own `Can` as the second line of defence.
//
// `searchVaults` is here because both vault selects are the vault list, and
// `searchPhysicalPieces` because step 2 has nothing to offer without it.
// ─────────────────────────────────────────────────────────────────────────────

export const VAULT_TRANSFER_FLOW_PERMS = [
  PERM.createVaultTransferApiV1AdminDeliveryTransfersPost,
  PERM.searchVaultsApiV1AdminDeliveryVaultsGet,
  PERM.searchPhysicalPiecesApiV1AdminDeliveryPhysicalPiecesGet,
  PERM.addVaultTransferItemsApiV1AdminDeliveryTransfersTransferUuidItemsPost,
  PERM.dispatchVaultTransferApiV1AdminDeliveryTransfersTransferUuidDispatchPost,
];
