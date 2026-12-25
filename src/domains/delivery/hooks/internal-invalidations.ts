import type { QueryClient } from '@tanstack/react-query';

// ─────────────────────────────────────────────────────────────────────────────
// Which delivery queries a mutation makes stale.
//
// The domain has two things that go stale independently: the ORDER/TRANSFER
// records, and the physical STOCK they move. Anything that moves a piece —
// intake, vaulting, a transfer leg, an approval that reserves stock, a handover
// that takes it out — changes every stock view at once:
//
//   ['vaults']          vault list, vault detail, per-vault inventory, operations
//   ['vaults-summary']  the dashboard's per-metal totals
//   ['physical-pieces'] the site-wide piece search
//
// `vaults-summary` is a key of its own rather than a child of `vaults`, so it
// has to be named explicitly — leaving it out is why the dashboard cards used to
// sit on stale totals until `staleTime` expired.
// ─────────────────────────────────────────────────────────────────────────────

/** Every stock-derived view. Used by each mutation that actually moves a piece. */
const invalidateStock = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: ['vaults'] });
  queryClient.invalidateQueries({ queryKey: ['vaults-summary'] });
  queryClient.invalidateQueries({ queryKey: ['physical-pieces'] });
};

/**
 * Invalidate after a delivery-order mutation (approve / reject / handover /
 * cancel / assign / unassign) so the list, summary counts, and the open detail
 * all refetch.
 *
 * Stock goes with them: approving reserves pieces, a handover takes them out of
 * the vault for good, and a reject or cancel releases them again — so the vault
 * inventories, the dashboard totals and the piece searches are all stale too.
 */
export const invalidateAfterDeliveryOrderMutation = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: ['delivery-orders'] });
  queryClient.invalidateQueries({ queryKey: ['delivery-orders-summary'] });
  invalidateStock(queryClient);
};

/**
 * Invalidate vault queries after a create / update mutation so the list and any
 * open detail refetch. The `vaults-summary` figures are deliberately left alone:
 * they reflect the inventory held inside vaults, not the vault records, so plain
 * vault CRUD cannot change them.
 */
export const invalidateAfterVaultMutation = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: ['vaults'] });
};

/**
 * Invalidate after a delivery-product mutation so the catalog searches refetch.
 */
export const invalidateAfterDeliveryProductMutation = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: ['delivery-products'] });
};

/**
 * Invalidate after the delivery config is updated so the config refetches.
 * Only the config record itself: the switches and caps gate what an operator may
 * submit next, they do not restate any order or vault already stored.
 */
export const invalidateAfterDeliveryConfigMutation = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: ['delivery-config'] });
};

/**
 * Invalidate after an intake-sheet upload or a bulk vault assignment creates or
 * moves pieces. New INITIATE pieces show up in the piece searches, and vaulting
 * them adds real grams to a vault — so the inventories and the dashboard totals
 * move with them.
 */
export const invalidateAfterPieceIntakeMutation = (queryClient: QueryClient) => {
  invalidateStock(queryClient);
};

/**
 * Invalidate after a vault-transfer mutation (create / add or remove items /
 * dispatch / receive / cancel). Dispatching and receiving move pieces between
 * vaults, so every stock view refetches along with the transfer itself.
 */
export const invalidateAfterVaultTransferMutation = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: ['vault-transfers'] });
  invalidateStock(queryClient);
};
