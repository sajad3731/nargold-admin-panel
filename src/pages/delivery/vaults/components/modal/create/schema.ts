import type {
  BodyCreateVaultApiV1AdminDeliveryVaultsPost,
  UpdateVaultRestInputDTOV1,
} from '@/api/generated/api';
import type { MappedVaultDetail } from '@/domains/delivery/mappers/vault-detail.mapper';
import type { TranslateFn } from '@/types/schema.types';

import z from 'zod';

import { VaultStatusType } from '@/api/generated/api';

// ── Toggle status enum (drives the enum switch) + boolean boundary helpers ────
export const VAULT_STATUS = {
  active: VaultStatusType.ACTIVE,
  inactive: VaultStatusType.INACTIVE,
} as const;
export type VaultStatus = (typeof VAULT_STATUS)[keyof typeof VAULT_STATUS];

export const boolToStatus = (value: boolean): VaultStatus =>
  value ? VAULT_STATUS.active : VAULT_STATUS.inactive;
export const statusToBool = (value: VaultStatus): boolean => value === VAULT_STATUS.active;

const statusEnum = z.enum([VAULT_STATUS.active, VAULT_STATUS.inactive]);

export const getFormSchema = (t: TranslateFn) =>
  z.object({
    logo: z.union([z.instanceof(File), z.string(), z.null()]),
    /**
     * The status the vault arrived with — not an input, and not rendered. The
     * switch below is two-state while the API is three, so this is what lets a
     * `COMING_SOON` vault be saved without being demoted (see
     * `resolveStatusType`). Null on create.
     */
    originalStatusType: z.enum(VaultStatusType).nullable(),
    name: z.string().min(1, { error: t('field-required') }),
    code: z.string().min(1, { error: t('field-required') }),
    city: z.string().min(1, { error: t('field-required') }),
    representativeName: z.string(),
    contactPhone: z.string(),
    contactLandlineNumber: z.string(),
    fullAddress: z.string(),
    latitude: z.string(),
    longitude: z.string(),
    workingHours: z.string(),
    isPickupEnabled: statusEnum,
    isShipmentEnabled: statusEnum,
    displayToUser: statusEnum,
    statusType: statusEnum,
  });

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  logo: null,
  originalStatusType: null,
  name: '',
  code: '',
  city: '',
  representativeName: '',
  contactPhone: '',
  contactLandlineNumber: '',
  fullAddress: '',
  latitude: '',
  longitude: '',
  workingHours: '',
  isPickupEnabled: VAULT_STATUS.inactive,
  isShipmentEnabled: VAULT_STATUS.inactive,
  displayToUser: VAULT_STATUS.inactive,
  statusType: VAULT_STATUS.active,
};

/**
 * Response → form: seeds the edit form from a fetched vault detail. Nullable
 * API fields fall back to empty strings, and `COMING_SOON` (not representable
 * on the two-state switch) *reads* as inactive — but the real status is kept in
 * `originalStatusType` so saving an untouched switch does not write the reading
 * back as fact.
 */
export const detailToFormValues = (detail: MappedVaultDetail): FormValues => ({
  logo: detail.logo_file?.url ?? null,
  originalStatusType: detail.status_type,
  name: detail.name,
  code: detail.code,
  city: detail.city,
  representativeName: detail.representative_name ?? '',
  contactPhone: detail.contact_phone ?? '',
  contactLandlineNumber: detail.contact_landline_number ?? '',
  fullAddress: detail.full_address ?? '',
  latitude: detail.latitude ?? '',
  longitude: detail.longitude ?? '',
  workingHours: detail.working_hours ?? '',
  isPickupEnabled: boolToStatus(detail.is_pickup_enabled),
  isShipmentEnabled: boolToStatus(detail.is_shipment_enabled),
  displayToUser: boolToStatus(detail.display_to_user),
  statusType: boolToStatus(detail.status_type === VaultStatusType.ACTIVE),
});

/** Optional API text fields are omitted rather than sent as empty strings. */
const orNull = (value: string) => value.trim() || null;

/**
 * The status to write back. `VaultStatusType` has three values and the switch
 * has two, so "inactive" on screen means either INACTIVE or COMING_SOON. While
 * the switch still agrees with the status the vault arrived with, that original
 * is what is sent — otherwise editing a phone number on a COMING_SOON vault
 * would quietly demote it to INACTIVE. Flipping the switch is an explicit
 * choice and overrides it.
 */
const resolveStatusType = ({ statusType, originalStatusType }: FormValues): VaultStatusType =>
  originalStatusType && statusToBool(statusType) === (originalStatusType === VaultStatusType.ACTIVE)
    ? originalStatusType
    : statusType;

/**
 * Form → create request. The endpoint is multipart, so `logo` is only carried
 * when the user actually picked a file (a string value is an existing URL).
 */
export const formToCreateBody = (
  values: FormValues
): BodyCreateVaultApiV1AdminDeliveryVaultsPost => ({
  name: values.name,
  code: values.code,
  city: values.city,
  representative_name: orNull(values.representativeName),
  contact_phone: orNull(values.contactPhone),
  contact_landline_number: orNull(values.contactLandlineNumber),
  full_address: orNull(values.fullAddress),
  latitude: orNull(values.latitude),
  longitude: orNull(values.longitude),
  working_hours: orNull(values.workingHours),
  status_type: resolveStatusType(values),
  display_to_user: statusToBool(values.displayToUser),
  is_shipment_enabled: statusToBool(values.isShipmentEnabled),
  is_pickup_enabled: statusToBool(values.isPickupEnabled),
  logo: values.logo instanceof File ? values.logo : null,
});

/**
 * Form → patch request. `UpdateVaultRestInputDTOV1` has no logo field, so the
 * avatar is create-only; editing one is not supported by the API. Every other
 * field the form shows is carried, including `is_shipment_enabled` — a PATCH
 * treats an omitted key as unchanged, so leaving one out makes its switch look
 * saved when it was not. `status_type` is the one field that is not taken
 * straight off the form — see `resolveStatusType`.
 */
export const formToUpdateBody = (values: FormValues): UpdateVaultRestInputDTOV1 => ({
  name: values.name,
  code: values.code,
  city: values.city,
  representative_name: orNull(values.representativeName),
  contact_phone: orNull(values.contactPhone),
  contact_landline_number: orNull(values.contactLandlineNumber),
  full_address: orNull(values.fullAddress),
  latitude: orNull(values.latitude),
  longitude: orNull(values.longitude),
  working_hours: orNull(values.workingHours),
  status_type: resolveStatusType(values),
  display_to_user: statusToBool(values.displayToUser),
  is_pickup_enabled: statusToBool(values.isPickupEnabled),
  is_shipment_enabled: statusToBool(values.isShipmentEnabled),
});
