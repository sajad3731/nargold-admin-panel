import type { InventoryPnlReportOutputDTOV1 } from '@/api/generated/api';

import { useCallback } from 'react';

import { useGetInventoryPnlReportApiV1AdminOtcInventoryPnlReportGet } from '@/api/generated/api';

import { useCurrencyMeta } from '@/domains/currencies/hooks/useCurrencyMeta';

import {
  mapInventoryPnl,
  mapInventoryPnlInput,
  type MappedInventoryPnlInput,
} from '@/domains/inventory/mappers/inventory-pnl-report.mapper';

type OriginalQueryOptions = Parameters<
  typeof useGetInventoryPnlReportApiV1AdminOtcInventoryPnlReportGet
>;

export const useInventoryPnlReport = (
  params: MappedInventoryPnlInput,
  options?: OriginalQueryOptions[1]
) => {
  const resolveCurrencyMeta = useCurrencyMeta();

  const select = useCallback(
    (data: InventoryPnlReportOutputDTOV1) => mapInventoryPnl(data, resolveCurrencyMeta),
    [resolveCurrencyMeta]
  );

  return useGetInventoryPnlReportApiV1AdminOtcInventoryPnlReportGet(mapInventoryPnlInput(params), {
    query: {
      queryKey: ['inventory-pnl-report', params],
      ...options?.query,
      enabled: Boolean(params.from && params.to) && options?.query?.enabled !== false,
      select,
    },
  });
};
