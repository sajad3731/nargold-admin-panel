import type {
  SearchVaultInventoryOutputDTOV1,
  VaultInventoryMetalGroupOutputDTOV1,
} from '@/api/generated/api';
import type { MappedSearchVaultInventoryInput } from '@/domains/delivery/mappers/search-vault-inventory.mapper';

import { useCallback } from 'react';

import { useSearchVaultInventoryApiV1AdminDeliveryVaultsVaultUuidInventoryGet } from '@/api/generated/api';

import { useMetalPrecision } from '@/domains/currencies/hooks/useMetalPrecision';
import {
  mapSearchVaultInventoryInput,
  mapSearchVaultInventoryItem,
} from '@/domains/delivery/mappers/search-vault-inventory.mapper';

type OriginalQueryOptions = Parameters<
  typeof useSearchVaultInventoryApiV1AdminDeliveryVaultsVaultUuidInventoryGet
>;

/**
 * Search wrapper for a single vault's product inventory. Accepts a nullable
 * vault uuid, gates the request on it, maps the camelCase filter input to the
 * generated params, and each row to `MappedSearchVaultInventoryItem`.
 */
export const useSearchVaultInventory = (
  vaultUuid?: string | null,
  params?: MappedSearchVaultInventoryInput,
  options?: OriginalQueryOptions[2]
) => {
  // Fallback only — the group's own `metal_meta` wins wherever it is present.
  const metalPrecision = useMetalPrecision();

  // Each group carries its own `metal_meta`, so the gram figures are cut to the
  // metal's real precision rather than to a guess; the currencies config stands
  // in for a group that arrives without meta.
  //
  // Memoised for a stable identity — see the note in `useSearchVaults`.
  const select = useCallback(
    ({ gold, silver, form_type_metas }: SearchVaultInventoryOutputDTOV1) => {
      const mapGroup = (group: VaultInventoryMetalGroupOutputDTOV1) => ({
        ...group,
        items: group.items.map((item) =>
          mapSearchVaultInventoryItem(
            item,
            group.metal_meta?.precision ?? metalPrecision(group.metal_type, item.karat)
          )
        ),
      });

      return { gold: mapGroup(gold), silver: mapGroup(silver), form_type_metas };
    },
    [metalPrecision]
  );

  return useSearchVaultInventoryApiV1AdminDeliveryVaultsVaultUuidInventoryGet(
    vaultUuid ?? '',
    params ? mapSearchVaultInventoryInput(params) : undefined,
    {
      query: {
        enabled: !!vaultUuid,
        queryKey: ['vaults', 'inventory', vaultUuid, params],
        ...options?.query,
        select,
      },
    }
  );
};
