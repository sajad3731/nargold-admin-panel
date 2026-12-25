import type { ReactNode } from 'react';

import type { KYCLevelType } from '@/api/generated/api';
import {
  CampaignActionType,
  CampaignPayoutStatusType,
  CategoryType,
  DeliveryRejectionReasonType,
  DepositType,
  EmailVariantType,
  GiftCodeVariantType,
  MetalType,
  NotificationType,
  OTCDiscountType,
  OTCDiscountUsageType,
  OTCDiscountUserAccessType,
  ParticipatorType,
  ProductFormType,
  StrategyType,
} from '@/api/generated/api';
import {
  CampaignStatusChipMapper,
  DeliveryStatusChipMapper,
  DepositStatusChipMapper,
  EnforcementModeChipMapper,
  FeatureStatusChipMapper,
  FeatureVariantsChipMapper,
  FiatWithdrawStatusChipMapper,
  KycAccessStatusChipMapper,
  MarketStatusChipMapper,
  MovementTypeChipMapper,
  PhysicalPieceStatusChipMapper,
  PieceMovementTypeChipMapper,
  SideChipMapper,
  TradeStatusChipMapper,
  UserActivationStatusChipMapper,
  VaultTransferStatusChipMapper,
} from '@/constants/chips';
import {
  GiftAudienceGroup,
  GiftExistingUserScope,
  GiftNewUserScope,
} from '@/types/gift-code.types';

type Option<T extends string> = { value: T; label: string };

/**
 * Builds `{ value, label }` select options from an existing chip mapper.
 *
 * The mapper (in `chips.ts`) is already declared `Record<EnumType, ...>`, so it
 * is exhaustive over the generated-api enum: adding or removing an enum member
 * on the backend + `yarn gen:api` breaks the build in `chips.ts` until the
 * mapper is updated, and the derived select then follows automatically. This is
 * the preferred wiring — one exhaustive source per enum, shared by chip + select.
 */
const mapperToOptions = <T extends string>(mapper: Record<T, { label?: ReactNode }>): Option<T>[] =>
  (Object.entries(mapper) as [T, { label?: ReactNode }][]).map(([value, { label }]) => ({
    value,
    // Mapper labels are always i18n-key strings, though ChipProps types them as ReactNode.
    label: label as string,
  }));

/**
 * Builds `{ value, label }` select options from a generated-api enum const with
 * an *exhaustive* label map.
 *
 * Because `labels` is typed `Record<EnumType, string>`, adding or removing an
 * enum member on the backend + `yarn gen:api` breaks the build here until the
 * label map is updated — so API changes surface immediately at compile time.
 * Use for enums that have no chip mapper. For a full-enum select that has a chip
 * mapper, prefer `mapperToOptions`.
 */
const enumToOptions = <T extends string>(
  enumObj: Record<string, T>,
  labels: Record<T, string>
): Option<T>[] => Object.values(enumObj).map((value) => ({ value, label: labels[value] }));

/**
 * Like `enumToOptions` but derives the label from a translation-key prefix
 * instead of an exhaustive map — so it does NOT fail the build on enum changes.
 *
 * Reserved for large, backend-driven enums where an exhaustive map would be a
 * maintenance tax and silent auto-sync is the desired behaviour (e.g. a filter
 * dropdown that should just list whatever the backend currently supports). A new
 * member renders its raw i18n key until a translation is added. Prefer the
 * build-gated helpers above for everything else.
 */
const enumToOptionsAuto = <T extends string>(
  enumObj: Record<string, T>,
  prefix: string
): Option<T>[] => Object.values(enumObj).map((value) => ({ value, label: `${prefix}.${value}` }));

// ── Chip-backed selects (exhaustiveness enforced by the mapper in chips.ts) ──

export const ACCOUNT_STATUS = mapperToOptions(UserActivationStatusChipMapper);

export const KYC_ACCESS_STATUS = mapperToOptions(KycAccessStatusChipMapper);

export const FEATURE_DISPLAY_TYPE = mapperToOptions(FeatureStatusChipMapper);

export const FEATURE_BADGE_VARIANT = mapperToOptions(FeatureVariantsChipMapper);

export const DEPOSIT_STATUS = mapperToOptions(DepositStatusChipMapper);

export const WITHDRAW_STATUS = mapperToOptions(FiatWithdrawStatusChipMapper);

export const TRADE_STATUS = mapperToOptions(TradeStatusChipMapper);

export const MARKET_CONFIGS_STATUS = mapperToOptions(MarketStatusChipMapper);

export const INVENTORY_MOVEMENT = mapperToOptions(MovementTypeChipMapper);

export const ENFORCEMENT_MODE = mapperToOptions(EnforcementModeChipMapper);

export const TRADE_SIDE = mapperToOptions(SideChipMapper);

export const DELIVERY_STATUS = mapperToOptions(DeliveryStatusChipMapper);

export const PHYSICAL_PIECE_STATUS = mapperToOptions(PhysicalPieceStatusChipMapper);

export const PIECE_MOVEMENT_TYPE = mapperToOptions(PieceMovementTypeChipMapper);

export const VAULT_TRANSFER_STATUS = mapperToOptions(VaultTransferStatusChipMapper);

export const GIFT_CAMPAIGN_STATUS = mapperToOptions(CampaignStatusChipMapper);

/** The status of the code itself, which a static campaign can be edited to flip. */
export const GIFT_CODE_STATUS = GIFT_CAMPAIGN_STATUS;

// ── Enum-backed selects with no chip mapper (exhaustive label maps) ──

export const NOTIFICATION_CATEGORY = enumToOptions(CategoryType, {
  GENERAL: 'notification-categories.GENERAL',
  SECURITY: 'notification-categories.SECURITY',
  KYC: 'notification-categories.KYC',
  TRANSACTION: 'notification-categories.TRANSACTION',
  NEWS: 'notification-categories.NEWS',
  OPS: 'notification-categories.OPS',
  MARKETING: 'notification-categories.MARKETING',
});

export const DEPOSIT_TYPE = enumToOptions(DepositType, {
  ACCOUNT_TO_ACCOUNT: 'deposit-types.ACCOUNT_TO_ACCOUNT',
  CARD_TO_CARD: 'deposit-types.CARD_TO_CARD',
  MANUAL: 'deposit-types.MANUAL',
  IPG: 'deposit-types.IPG',
});

export const TRADE_STRATEGY = enumToOptions(StrategyType, {
  CROSS: 'strategy-type.CROSS',
  TRIANGLE: 'strategy-type.TRIANGLE',
});

export const DISCOUNT_TYPE = enumToOptions(OTCDiscountType, {
  PERCENTAGE: 'discount-types.PERCENTAGE',
  FIXED: 'discount-types.FIXED',
});

export const DISCOUNT_USAGE_TYPE = enumToOptions(OTCDiscountUsageType, {
  ONE_TIME: 'discount-usage.ONE_TIME',
  MULTI_TIME: 'discount-usage.MULTI_TIME',
});

export const DISCOUNT_USER_ACCESS_TYPE = enumToOptions(OTCDiscountUserAccessType, {
  ALL_USERS: 'discount-user-access-types.ALL_USERS',
  SPECIFIC_USERS: 'discount-user-access-types.SPECIFIC_USERS',
  UTM_USERS: 'discount-user-access-types.UTM_USERS',
});

export const METAL_TYPE = enumToOptions(MetalType, {
  GOLD: 'metal-types.GOLD',
  SILVER: 'metal-types.SILVER',
});

export const PRODUCT_FORM_TYPE = enumToOptions(ProductFormType, {
  BAR: 'product-form-types.BAR',
  COIN: 'product-form-types.COIN',
  JEWELRY: 'product-form-types.JEWELRY',
});

// The reject-request modal has no Figma-specified reason picker, so this select
// is the one place the enum surfaces in the UI.
export const DELIVERY_REJECTION_REASON = enumToOptions(DeliveryRejectionReasonType, {
  KYC_INSUFFICIENT: 'delivery-rejection-reasons.KYC_INSUFFICIENT',
  SUSPECTED_FRAUD: 'delivery-rejection-reasons.SUSPECTED_FRAUD',
  INVALID_REQUEST: 'delivery-rejection-reasons.INVALID_REQUEST',
  OTHER: 'delivery-rejection-reasons.OTHER',
});

/** «نوع کد» — a social campaign is the one that carries an equivalent code. */
export const GIFT_CODE_VARIANT = enumToOptions(GiftCodeVariantType, {
  NORMAL: 'gift.variant-types.NORMAL',
  SOCIAL: 'gift.variant-types.SOCIAL',
});

export const GIFT_ACTION = enumToOptions(CampaignActionType, {
  KYC_ONE_VERIFIED: 'gift.actions.KYC_ONE_VERIFIED',
  FIRST_TRADE: 'gift.actions.FIRST_TRADE',
});

/** «وضعیت» of a payout already made to a user — not of the campaign or the code. */
export const GIFT_PAYOUT_STATUS = enumToOptions(CampaignPayoutStatusType, {
  COMPLETED: 'gift.payout-statuses.COMPLETED',
  REVERSED: 'gift.payout-statuses.REVERSED',
});

/**
 * Which leg of the campaign event a payout belongs to — the referrer's, the
 * referee's, or the user's own.
 */
export const CAMPAIGN_PARTICIPATOR = enumToOptions(ParticipatorType, {
  SELF: 'campaign.participator-types.SELF',
  REFERRER: 'campaign.participator-types.REFERRER',
  REFEREE: 'campaign.participator-types.REFEREE',
});

/**
 * The audience selects of the create form. The API takes one flat
 * `CampaignAudienceType`; these three drive the two-step question the design
 * asks, and `toCampaignAudienceType` folds the answer back down.
 */
export const GIFT_AUDIENCE_GROUP = enumToOptions(GiftAudienceGroup, {
  ALL: 'gift.audience-groups.ALL',
  NEW: 'gift.audience-groups.NEW',
  EXISTING: 'gift.audience-groups.EXISTING',
});

export const GIFT_NEW_USER_SCOPE = enumToOptions(GiftNewUserScope, {
  ALL_NEW: 'gift.audience-scopes.ALL_NEW',
  UTM_CAMPAIGN: 'gift.audience-scopes.UTM_CAMPAIGN',
});

export const GIFT_EXISTING_USER_SCOPE = enumToOptions(GiftExistingUserScope, {
  ALL_EXISTING: 'gift.audience-scopes.ALL_EXISTING',
  SPECIFIC: 'gift.audience-scopes.SPECIFIC',
});

/**
 * Curated, not the whole enum: `NotificationType` carries every system event,
 * and only the gift-code announcement can be attached to a campaign.
 */
export const GIFT_NOTIFICATION_TYPE: Option<NotificationType>[] = [
  { value: 'GIFT_CODE', label: 'notification-types.GIFT_CODE' },
];

// Large, backend-driven enum (66 members): auto-synced by prefix, not build-gated.
// A new notification type surfaces automatically; add its `notification-types.*`
// translation key when it appears. See `enumToOptionsAuto` for the rationale.
export const NOTIFICATION_TYPE = enumToOptionsAuto(NotificationType, 'notification-types');

/**
 * The badge an email's hero illustration carries — authoring metadata, nothing
 * more (docs/email-notification-templates.md §5.4.1).
 *
 * It picks no illustration and no colour: the badge is baked into the hero JPG
 * and the gradient is brand orange in every variant, so two templates differing
 * only here render byte-identical HTML. `EMAIL_HERO` below chooses the artwork.
 */
export const EMAIL_VARIANT = enumToOptions(EmailVariantType, {
  SUCCESS: 'email-variants.SUCCESS',
  ERROR: 'email-variants.ERROR',
  INFO: 'email-variants.INFO',
});

// ── Custom selects: no matching generated enum, kept hand-written ──

export const USER_LEVEL: Option<KYCLevelType>[] = [
  { value: 'BASIC', label: 'kyc-level.BASIC' },
  { value: 'ONE', label: 'kyc-level.ONE' },
  // { value: 'TWO', label: 'kyc-level.TWO' },
];

// Custom: no matching enum in the generated api.
export const ACTIVATION_STATUS: Option<'ACTIVE' | 'INACTIVE'>[] = [
  { value: 'ACTIVE', label: 'active' },
  { value: 'INACTIVE', label: 'not-active' },
];

// Custom: no matching enum in the generated api.
export const BANNER_STATUS: Option<'enable' | 'disable' | 'all'>[] = [
  { value: 'all', label: 'all' },
  { value: 'enable', label: 'active' },
  { value: 'disable', label: 'not-active' },
];

export const CONTENT_PUBLISHED_STATUS: Option<'true' | 'false'>[] = [
  { value: 'true', label: 'content.published' },
  { value: 'false', label: 'content.draft' },
];

export const ACTIVE_STATUS: Option<'true' | 'false'>[] = [
  { value: 'true', label: 'active' },
  { value: 'false', label: 'not-active' },
];

/**
 * The fifteen published title icons, one per email template
 * (docs/email/README.md). Stored in `hero_url`; the badge is baked into each
 * icon, so `variant` does not pick one.
 *
 * The value is the short path the email shell resolves against the backend's
 * single `assets_base_url`, not a full URL — so moving host later is one
 * backend value rather than fifteen config edits. A path outside the set still
 * resolves against the base URL — a 404 there is a broken image, not the
 * icon-less title, which only an EMPTY `hero_url` gets. A stored value outside
 * the set (a versioned re-export) is offered as an extra option by the form.
 */
export const EMAIL_HERO: Option<string>[] = [
  { value: 'icon/deposit-success.png', label: 'email-hero.deposit-success' },
  { value: 'icon/deposit-failed.png', label: 'email-hero.deposit-failed' },
  { value: 'icon/withdraw-success.png', label: 'email-hero.withdraw-success' },
  { value: 'icon/withdraw-failed.png', label: 'email-hero.withdraw-failed' },
  { value: 'icon/login-success.png', label: 'email-hero.login-success' },
  { value: 'icon/login-failed.png', label: 'email-hero.login-failed' },
  { value: 'icon/kyc-approved.png', label: 'email-hero.kyc-approved' },
  { value: 'icon/kyc-rejected.png', label: 'email-hero.kyc-rejected' },
  { value: 'icon/2fa-enabled.png', label: 'email-hero.2fa-enabled' },
  { value: 'icon/password-changed.png', label: 'email-hero.password-changed' },
  { value: 'icon/trade-success.png', label: 'email-hero.trade-success' },
  { value: 'icon/email-verified.png', label: 'email-hero.email-verified' },
  { value: 'icon/bank-added.png', label: 'email-hero.bank-added' },
  { value: 'icon/bank-removed.png', label: 'email-hero.bank-removed' },
  { value: 'icon/otp.png', label: 'email-hero.otp' },
];

// ── Physical-piece dimensions: hand-maintained, NOT enum- or backend-backed ──
//
// `nominal_weight_grams` and `karat` are single exact-match scalars on the
// physical-pieces search endpoint, and there is no options endpoint to build
// these lists from — they are the sizes/purities the vaults actually stock, and
// have to be edited by hand when a new one is introduced. Values are strings so
// they round-trip through a form field unchanged; labels are plain numbers (not
// i18n keys) and the گرم / عیار unit is composed at the call site.
export const PIECE_WEIGHT_GRAMS: Option<string>[] = ['1', '2', '5', '10', '20', '50', '100'].map(
  (value) => ({ value, label: value })
);

// Mixed scale, matching CurrencyMeta.karat: gold is quoted in karats (18/24),
// silver in fineness (925/999).
export const PIECE_KARAT: Option<string>[] = ['18', '24', '925', '999'].map((value) => ({
  value,
  label: value,
}));

// ── Per-metal splits of the two lists above ──
//
// Same hand-maintained values, keyed by metal, for the screens that are already
// scoped to one metal (a GOLD/SILVER tab) and so must not offer the other
// metal's sizes/purities. The flat lists above stay for the screens where the
// metal itself is a filter.
//
// TODO: confirm the gram lists with the catalog — the karat split is exact
// (gold in karats, silver in fineness), the weights are a best guess.
export const METAL_WEIGHT_GRAMS: Record<MetalType, Option<string>[]> = {
  GOLD: ['0.5', '1', '2', '5', '10', '20', '50', '100'].map((value) => ({ value, label: value })),
  SILVER: ['1', '5', '10', '20', '50', '100', '500', '1000'].map((value) => ({
    value,
    label: value,
  })),
};

export const METAL_KARAT: Record<MetalType, Option<string>[]> = {
  GOLD: ['18', '24'].map((value) => ({ value, label: value })),
  SILVER: ['925', '999'].map((value) => ({ value, label: value })),
};
