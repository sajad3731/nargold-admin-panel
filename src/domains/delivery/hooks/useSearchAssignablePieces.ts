import type {
  SearchAssignablePiecesApiV1AdminDeliveryOrdersOrderUuidItemsItemUuidAssignablePiecesGetParams as SearchAssignablePiecesParams,
  SearchAssignablePiecesOutputDTOV1,
} from '@/api/generated/api';

import { useSearchAssignablePiecesApiV1AdminDeliveryOrdersOrderUuidItemsItemUuidAssignablePiecesGet } from '@/api/generated/api';

import { mapAssignablePiece } from '@/domains/delivery/mappers/search-assignable-pieces.mapper';

type OriginalQueryOptions = Parameters<
  typeof useSearchAssignablePiecesApiV1AdminDeliveryOrdersOrderUuidItemsItemUuidAssignablePiecesGet
>;

// Hoisted so its identity is stable: react-query only reuses the previous select
// result while the function reference holds, and callers compare `rows` by
// identity to decide whether to re-run their own matching.
const selectPieces = ({ items, ...data }: SearchAssignablePiecesOutputDTOV1) => ({
  ...data,
  rows: items?.map(mapAssignablePiece) ?? [],
});

/**
 * Pieces that can still be assigned to a given delivery-order item. Accepts
 * nullable order / item uuids and gates the request on both. The only filter is
 * `serial_number`, and there is no pagination, so the params pass straight
 * through; each row is mapped to `MappedAssignablePiece`.
 *
 * Keyed under `delivery-orders` so `invalidateAfterDeliveryOrderMutation`
 * refreshes it — assigning or handing over pieces changes what remains
 * assignable.
 */
export const useSearchAssignablePieces = (
  orderUuid?: string | null,
  itemUuid?: string | null,
  params?: SearchAssignablePiecesParams,
  options?: OriginalQueryOptions[3]
) =>
  useSearchAssignablePiecesApiV1AdminDeliveryOrdersOrderUuidItemsItemUuidAssignablePiecesGet(
    orderUuid ?? '',
    itemUuid ?? '',
    params,
    {
      query: {
        enabled: !!orderUuid && !!itemUuid,
        queryKey: ['delivery-orders', 'assignable-pieces', orderUuid, itemUuid, params],
        ...options?.query,
        select: selectPieces,
      },
    }
  );
