import type { VaultDetailOutputDTOV1 } from '@/api/generated/api';

// ----------------------------------------------------------------------

/**
 * `VaultDetailOutputDTOV1` with its original snake_case keys, where `vault_uuid`
 * is exposed as `id`. The remaining fields (including `latitude` / `longitude`,
 * which are coordinates rather than gram figures) pass through untouched.
 */
export interface MappedVaultDetail extends Omit<VaultDetailOutputDTOV1, 'vault_uuid'> {
  id: VaultDetailOutputDTOV1['vault_uuid'];
}

export const mapVaultDetail = ({
  vault_uuid,
  ...vault
}: VaultDetailOutputDTOV1): MappedVaultDetail => ({
  id: vault_uuid,
  ...vault,
});
