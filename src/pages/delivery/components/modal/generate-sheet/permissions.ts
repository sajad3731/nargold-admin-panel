import { PERM } from '@/auth/permissions.generated';

// ─────────────────────────────────────────────────────────────────────────────
// Every permission the bullion-strike-sheet flow needs to reach its end.
//
// The sheet itself is built in the browser, but neither half of the flow works
// without both of these: the وزن column is a required field whose options are
// the product catalog, and the filled sheet is posted back to the intake-sheet
// endpoint. Missing `searchProducts` leaves a form that can never be submitted,
// which is worse than an absent button.
// ─────────────────────────────────────────────────────────────────────────────

export const SHEET_FLOW_PERMS = [
  PERM.uploadPieceIntakeSheetApiV1AdminDeliveryPiecesIntakeSheetPost,
  PERM.searchProductsApiV1AdminDeliveryProductsGet,
];
