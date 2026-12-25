import type { CreateVaultTransferRestInputDTOV1 } from '@/api/generated/api';

import { addPhoneCountryPrefix } from '@/utils/number';

//-------------------------------------------------------------------------
// Create-transfer request body.
//
// Lives here rather than in the wizard's schema so the phone conversion happens
// at the mapper boundary, the same as every other domain: the admin types
// `09…`, the backend is given `+98…`.
//-------------------------------------------------------------------------

/** The wizard's step-1 values. camelCase, because these are ours, not the API's. */
export interface CreateVaultTransferInput {
  sourceVaultId: string;
  destinationVaultId: string;
  transferorName: string;
  /** As typed — normalised to `+98…` on the way out. */
  phone: string;
}

export const mapCreateVaultTransferInput = ({
  sourceVaultId,
  destinationVaultId,
  transferorName,
  phone,
}: CreateVaultTransferInput): CreateVaultTransferRestInputDTOV1 => ({
  source_vault_uuid: sourceVaultId,
  destination_vault_uuid: destinationVaultId,
  transferor_name: transferorName.trim(),
  // The schema validates the number before this runs, so the fallback is only
  // there to keep the field a string — it is never reached in practice.
  transferor_phone_number: addPhoneCountryPrefix(phone) ?? '',
});
