import type {
  VaultMetalGroupSummaryOutputDTOV1,
  VaultsSummaryOutputDTOV1,
} from '@/api/generated/api';
import type { MetalPrecisionResolver } from '@/utils/number';

import { normalizeAndTrimDecimal } from '@/utils/number';

//-------------------------------------------------------------------------
// Per-metal vault totals, split into the karat buckets the dashboard cards show.
//
// Precision, in order: the group's own `metal_meta` — the backend's statement of
// how many decimals mean anything for that metal — then the currencies config by
// (metal, karat) when the group carried none. No hardcoded default beyond that:
// these are figures the backend sent, and a guess of ours must not truncate one.
//-------------------------------------------------------------------------

export type MappedVaultSummary = ReturnType<typeof mapVaultSummary>;

export const mapVaultSummary = (
  { gold, silver }: VaultsSummaryOutputDTOV1,
  metalPrecision?: MetalPrecisionResolver
) => {
  const bucket = (group: VaultMetalGroupSummaryOutputDTOV1, karat: number) => {
    const item = group.items.find((entry) => entry.karat === karat);
    const precision = group.metal_meta?.precision ?? metalPrecision?.(group.metal_type, karat);

    return {
      total: normalizeAndTrimDecimal(item?.inventory_grams, { precision }),
      reserved: normalizeAndTrimDecimal(item?.reserved_grams, { precision }),
    };
  };

  return {
    gold18: bucket(gold, 18),
    gold24: bucket(gold, 24),
    silver925: bucket(silver, 925),
    silver999: bucket(silver, 999),
  };
};
