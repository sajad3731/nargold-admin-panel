import type { UseTableReturn } from '@/components/table';
import type { MappedSearchDeliveryProductsInput } from '@/domains/delivery/mappers/search-delivery-products.mapper';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';

import { MetalType } from '@/api/generated/api';

import { useRoles } from '@/auth/context/use-roles';
import { PERM } from '@/auth/permissions.generated';
import { toast } from '@/components/snackbar';
import { useResetPageOnChange } from '@/hooks/use-reset-page-on-change';
import { useTableSearchParams } from '@/hooks/use-table-search-params';
import { useTranslate } from '@/locales';

import { useDeliveryConfig } from '@/domains/delivery/hooks/useDeliveryConfig';
import { useSearchDeliveryProducts } from '@/domains/delivery/hooks/useSearchDeliveryProducts';
import { useUpdateDeliveryConfig } from '@/domains/delivery/hooks/useUpdateDeliveryConfig';
import { useUpdateDeliveryProduct } from '@/domains/delivery/hooks/useUpdateDeliveryProduct';
import { mapUpdateDeliveryConfigInput } from '@/domains/delivery/mappers/delivery-config.mapper';
import {
  mapDeliveryProductToSettingsRow,
  mapUpdateDeliveryProductInput,
} from '@/domains/delivery/mappers/update-delivery-product.mapper';
import {
  defaultValues as filterDefaultValues,
  type FormValues as FilterFormValues,
  getFormSchema as getFilterSchema,
} from './components/table/schema';
import {
  deliverySettingsDefaultValues,
  type DeliverySettingsFormValues,
  getDeliverySettingsSchema,
} from './schema';

// ─────────────────────────────────────────────────────────────────────────────
// All form / query / submit logic for the delivery-settings page.
//
// Two react-hook-form contexts live here: the filters above the table (query
// only) and the editable settings saved by the EDIT/SAVE box.
//
// The catalog endpoint has no bulk update — `PATCH /products/{uuid}` takes one
// product — so a save fires one request per row whose fee actually changed and
// leaves untouched rows alone.
// ─────────────────────────────────────────────────────────────────────────────

export function useDeliverySettings(table: UseTableReturn) {
  const { t } = useTranslate();
  const { t: m } = useTranslate('messages');

  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedTab, setSelectedTab] = useState<MetalType>(MetalType.GOLD);

  // ── Permissions ────────────────────────────────────────────────────────────
  // The page saves through two endpoints, so each half is gated on its own: the
  // fee column on the product patch, «تعداد قطعه در هر سفارش» on the config one.
  // The edit affordance survives as long as either half is writable.
  const { can } = useRoles();
  const canEditProducts = can(PERM.updateProductApiV1AdminDeliveryProductsPhysicalProductUuidPatch);
  const canReadConfig = can(PERM.getDeliveryConfigApiV1AdminDeliveryConfigGet);
  const canEditConfig = can(PERM.replaceDeliveryConfigApiV1AdminDeliveryConfigPatch);

  // ── APIs ───────────────────────────────────────────────────────────────────
  const { mutateAsync: updateProduct, isPending: updateProductLoading } =
    useUpdateDeliveryProduct();
  const { mutateAsync: updateConfig, isPending: updateConfigLoading } = useUpdateDeliveryConfig();
  // The config panel is hidden without the read permission, so the request goes
  // with it rather than 403-ing on every page load.
  const { data: configData, isLoading: configDataLoading } = useDeliveryConfig({
    query: { enabled: canReadConfig },
  });

  // ── Forms ──────────────────────────────────────────────────────────────────
  const filterMethods = useForm<FilterFormValues>({
    resolver: zodResolver(getFilterSchema(t) as any),
    defaultValues: filterDefaultValues,
    mode: 'onChange',
  });

  const editMethods = useForm<DeliverySettingsFormValues>({
    resolver: zodResolver(getDeliverySettingsSchema(t) as any),
    defaultValues: deliverySettingsDefaultValues,
  });

  // ── Params ─────────────────────────────────────────────────────────────────
  // The GOLD/SILVER tab is the `metal_types` filter, but it lives in state rather
  // than in the form, so `useTableSearchParams` cannot see it — it pages the
  // table itself. Reset ahead of the params below so the new metal is never
  // asked for on the old metal's page number.
  useResetPageOnChange(table, [selectedTab]);

  const params = useTableSearchParams<MappedSearchDeliveryProductsInput, FilterFormValues>({
    control: filterMethods.control,
    filterFields: ['form_types', 'nominal_weight_grams', 'karat'],
    table,
  });

  // ── Data ───────────────────────────────────────────────────────────────────
  const { data, isLoading: deliveryProductLoading } = useSearchDeliveryProducts({
    ...params,
    metal_types: [selectedTab],
  });

  const rows = data?.rows ?? [];
  const rowsCount = data?.total_count || 0;

  // Seed one `settings` entry per row so each row binds to its own
  // `settings.${index}` slot, plus `maxCount` from the config record. `reset`
  // (not `setValue`) so the fetched values are the baseline the dirty check
  // below compares against — an untouched field must never be submitted.
  //
  // Never while the box is open: a background refetch (window focus, or another
  // save invalidating the list) would otherwise throw away edits in progress.
  //
  // Those slots are POSITIONAL, so skipping the re-seed only holds while the row
  // set itself holds. Paging and the metal tabs are therefore locked for as long
  // as the box is open (see index.tsx) — without that, page 2 would render page
  // 1's values and a save would patch page 1's products.
  useEffect(() => {
    if (isEditMode) return;

    editMethods.reset({
      ...editMethods.getValues(),
      maxCount: configData?.max_order_pieces ?? undefined,
      settings: rows.map(mapDeliveryProductToSettingsRow),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, configData, isEditMode]);

  // ── Submit ─────────────────────────────────────────────────────────────────
  // One save fans out to two endpoints: the per-product patches and — when
  // `maxCount` was edited — the config patch. They are independent, so they go out
  // together and the box only leaves edit mode if every one of them succeeded.
  const onSubmit = async ({ settings, maxCount }: DeliverySettingsFormValues) => {
    const { dirtyFields } = editMethods.formState;

    const changedRows = settings.filter(
      (_, index) => dirtyFields.settings?.[index]?.makingFeePercent
    );
    const configChanged =
      Boolean(dirtyFields.maxCount) && maxCount !== configData?.max_order_pieces;

    if (!changedRows.length && !configChanged) {
      setIsEditMode(false);
      return;
    }

    const requests: Promise<unknown>[] = changedRows.map(
      ({ physicalProductUuid, makingFeePercent }) =>
        updateProduct({
          physicalProductUuid,
          data: mapUpdateDeliveryProductInput({ makingFeePercent }),
        })
    );

    if (configChanged) {
      // The config endpoint is a PATCH, so the body carries only the one field
      // this page owns — the rest of the record is left as it is.
      requests.push(
        updateConfig(mapUpdateDeliveryConfigInput({ maxOrderPieces: maxCount ?? null }))
      );
    }

    try {
      await Promise.all(requests);
      toast.success(m('delivery.product-settings-updated'));
      setIsEditMode(false);
    } catch {
      // Interceptor has already surfaced the error; stay in edit mode so the
      // entered values survive a retry. Requests that did succeed are already
      // reflected by the invalidated queries.
    }
  };

  const onCancel = () => {
    editMethods.reset();
    setIsEditMode(false);
  };

  // The وزن / عیار options are scoped to the metal (gold is quoted in karats,
  // silver in fineness), so a value picked on one tab is not a valid option on
  // the other — clear both on switch. نوع is metal-agnostic and is kept.
  const onChangeTab = (metalType: MetalType) => {
    if (metalType === selectedTab) return;
    filterMethods.setValue('nominal_weight_grams', '');
    filterMethods.setValue('karat', '');
    setSelectedTab(metalType);
  };

  return {
    t,
    isEditMode,
    onEdit: () => setIsEditMode(true),
    onCancel,
    selectedTab,
    onChangeTab,
    filterMethods,
    editMethods,
    onSubmit: editMethods.handleSubmit(onSubmit),
    isSaving: updateProductLoading || updateConfigLoading,
    isLoading: deliveryProductLoading || configDataLoading,
    rows,
    rowsCount,
    canEditProducts,
    canReadConfig,
    canEditConfig,
  };
}
