import { PERM } from '@/auth/permissions.generated';

// ─────────────────────────────────────────────────────────────────────────────
// Every permission the "افزودن قطعه جدید" flow needs to reach its end.
//
// `searchPhysicalPieces` is what fills the table of INITIATE pieces — without it
// the modal reads as "nothing has been minted yet", which is a different and
// wrong answer. The destination select is the vault list, and the submit is the
// bulk vault assignment.
//
// The QR scan path additionally needs `bulkIntakePieces`; that one is a branch
// rather than the whole flow, so it keeps its own `Can` on the scan button.
// ─────────────────────────────────────────────────────────────────────────────

export const ADD_ITEM_FLOW_PERMS = [
  PERM.bulkAssignInitiatePiecesToVaultApiV1AdminDeliveryPiecesAssignVaultPost,
  PERM.searchVaultsApiV1AdminDeliveryVaultsGet,
  PERM.searchPhysicalPiecesApiV1AdminDeliveryPhysicalPiecesGet,
];
