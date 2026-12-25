import type { AssignablePieceOutputDTOV1 } from '@/api/generated/api';

// ----------------------------------------------------------------------

/**
 * `AssignablePieceOutputDTOV1` with its original snake_case keys, where
 * `piece_uuid` is exposed as `id`. `serial_number` is already display-ready and
 * passes through untouched.
 */
export type MappedAssignablePiece = ReturnType<typeof mapAssignablePiece>;

export const mapAssignablePiece = ({ piece_uuid, ...piece }: AssignablePieceOutputDTOV1) => ({
  id: piece_uuid,
  ...piece,
});
