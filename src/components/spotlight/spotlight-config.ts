import type { Permission } from '@/auth/permissions.generated';

import { PERM } from '@/auth/permissions.generated';

import { paths } from '@/routes/paths';

// ----------------------------------------------------------------------
// Flat search index for the spotlight (⌘K / Ctrl+K).
//
// One entry per destination declared in `src/routes/sections/dashboard.tsx`.
// `permission` mirrors the `guard(PERM.x, <Page />)` of the matching route, so
// the palette never offers a destination that answers with a 403 — the filter
// in `useSpotlightItems` drops anything the current roles can't reach. An entry
// with no `permission` mirrors an unguarded route and is always listed.
//
// Routes that take a path param (`/users/:id`, `/delivery/vaults/:id`, …) are
// left out on purpose: there is nothing to navigate to without an id. So are
// the routes the nav hides (crypto withdraw, KYB) and the section roots that
// only repeat one of their children (`/financial`, `/configs`).
//
// Same for routes that need state from a prior step: `configs/markets/create`
// reads the pair and strategy picked in the markets-page modal, so the
// "Markets" entry is the search result for starting that flow.
//
// `path` may carry a query string for pages whose internal tabs live in the
// URL, e.g. `path: `${paths.some.page}?tab=specific-tab``. The whole string
// (pathname + search) is handed to the router untouched.

export type SpotlightGroup =
  'users' | 'verification' | 'financial' | 'configs' | 'marketing' | 'content' | 'delivery';

type Translatable = {
  /** Human-readable name. Doubles as the i18n `defaultValue`, so an untranslated key degrades to this instead of showing the raw key. */
  title: string;
  /** Namespace-prefixed i18n key (`layout:…` / `common:…`). */
  titleKey: string;
};

export type SpotlightItem = Translatable & {
  /** Target route — pathname, optionally followed by a query string. */
  path: string;
  /** Endpoint permission the route's `PermGuard` checks. Omitted for routes guarded by `sections` alone, or not guarded at all. */
  permission?: Permission;
  /**
   * The endpoints the destination's own sections read, for a page that is a
   * strip of independently guarded sections rather than one list. The entry
   * survives while at least one section is readable, and disappears only when
   * the role holds none of them — the same `anyOf` its route guard applies, so
   * the palette never opens a page with nothing inside it.
   */
  sections?: readonly Permission[];
  group: SpotlightGroup;
};

// ----------------------------------------------------------------------

export const SPOTLIGHT_GROUPS: Record<SpotlightGroup, Translatable> = {
  users: { title: 'Users', titleKey: 'layout:header.items.users' },
  verification: { title: 'Verification', titleKey: 'layout:header.items.verification.root' },
  financial: { title: 'Financial', titleKey: 'layout:header.items.financial-management.root' },
  configs: { title: 'Configurations', titleKey: 'layout:header.items.configs.root' },
  marketing: { title: 'Marketing', titleKey: 'layout:header.items.marketing.root' },
  content: { title: 'Content', titleKey: 'layout:header.items.content.root' },
  delivery: { title: 'Delivery', titleKey: 'layout:header.items.delivery.root' },
};

// ----------------------------------------------------------------------

export const SPOTLIGHT_ITEMS: SpotlightItem[] = [
  // USER domain
  {
    title: 'Users',
    titleKey: 'layout:header.items.users',
    path: paths.users.root,
    permission: PERM.searchUsersApiV1AdminUsersGet,
    group: 'users',
  },
  {
    title: 'KYC requests',
    titleKey: 'layout:header.items.verification.kyc',
    path: paths.verification.kyc,
    permission: PERM.searchKycRequestsApiV1AdminKycRequestsGet,
    group: 'verification',
  },
  {
    title: 'Features',
    titleKey: 'layout:header.items.configs.features',
    path: paths.configs.features,
    permission: PERM.searchFeaturesApiV1AdminFeaturesGet,
    group: 'configs',
  },

  // FIAT domain
  {
    title: 'Account to account',
    titleKey: 'layout:header.items.financial-management.account-to-account',
    path: paths.financial.accountToAccount,
    permission: PERM.searchFiatDepositsApiV1AdminFiatDepositsGet,
    group: 'financial',
  },
  {
    title: 'Card to card',
    titleKey: 'layout:header.items.financial-management.card-to-card',
    path: paths.financial.cardToCard,
    permission: PERM.searchFiatDepositsApiV1AdminFiatDepositsGet,
    group: 'financial',
  },
  {
    title: 'Toman withdraw',
    titleKey: 'layout:header.items.financial-management.toman-withdraw',
    path: paths.financial.tomanWithdraw,
    permission: PERM.searchFiatWithdrawalsApiV1AdminFiatWithdrawalsGet,
    group: 'financial',
  },
  {
    title: 'Unassigned payments',
    titleKey: 'layout:header.items.financial-management.unassigned-payments',
    path: paths.financial.unassignedPayments,
    permission: PERM.searchIdentifiedDepositsApiV1AdminFiatIdentifiedDepositsGet,
    group: 'financial',
  },
  {
    title: 'KYC limitations',
    titleKey: 'layout:header.items.configs.kyc-limitations',
    path: paths.configs.kycLimitations,
    permission: PERM.searchKycLimitationConfigsApiV1AdminFiatKycLimitationConfigsGet,
    group: 'configs',
  },
  {
    title: 'Fiat config',
    titleKey: 'layout:header.items.configs.fiat-config',
    path: paths.configs.fiatConfig,
    permission: PERM.searchFiatConfigsApiV1AdminFiatConfigsGet,
    group: 'configs',
  },
  {
    title: 'Platform bank accounts',
    titleKey: 'layout:header.items.configs.platform-bank-accounts',
    path: paths.configs.platformBankAccounts,
    permission: PERM.searchPlatformBankAccountConfigsApiV1AdminFiatPlatformBankAccountConfigsGet,
    group: 'configs',
  },

  // OTC domain
  {
    title: 'Inventory dashboard',
    titleKey: 'common:inventory.dashboard-title',
    path: paths.financial.inventory.root,
    permission: PERM.getInventoryDashboardApiV1AdminOtcInventoryDashboardGet,
    group: 'financial',
  },
  {
    title: 'Inventory movements',
    titleKey: 'common:inventory.movements-title',
    path: paths.financial.inventory.movements,
    permission: PERM.searchOtcProviderInventoryMovementsApiV1AdminOtcProviderInventoryMovementsGet,
    group: 'financial',
  },
  {
    title: 'Inventory configs',
    titleKey: 'common:inventory.configs-title',
    path: paths.financial.inventory.configs.root,
    permission: PERM.searchOtcProviderInventoryConfigsApiV1AdminOtcProviderInventoryConfigsGet,
    group: 'financial',
  },
  {
    title: 'Inventory alerts',
    titleKey: 'common:inventory.alerts-title',
    path: paths.financial.inventory.alerts,
    permission: PERM.getInventoryAlertsApiV1AdminOtcInventoryAlertsGet,
    group: 'financial',
  },
  {
    title: 'Inventory reports',
    titleKey: 'common:inventory.reports-title',
    path: paths.financial.inventory.reports,
    permission: PERM.getInventoryPnlReportApiV1AdminOtcInventoryPnlReportGet,
    group: 'financial',
  },
  {
    title: 'OTC settlements',
    titleKey: 'layout:header.items.financial-management.otc',
    path: paths.financial.otc.settlements,
    permission: PERM.searchOtcTradesApiV1AdminOtcTradesGet,
    group: 'financial',
  },
  {
    title: 'Markets',
    titleKey: 'layout:header.items.configs.markets',
    path: paths.configs.markets.root,
    permission: PERM.searchOtcMarketConfigsApiV1AdminOtcMarketConfigsGet,
    group: 'configs',
  },

  // NOTIFICATION domain
  {
    title: 'Notifications',
    titleKey: 'layout:header.items.configs.notifications',
    path: paths.configs.notifications,
    permission: PERM.searchNotificationConfigsApiV1AdminNotificationConfigsGet,
    group: 'configs',
  },

  // ADMIN domain
  {
    title: 'App versions',
    titleKey: 'layout:header.items.configs.app-versions',
    path: paths.configs.appVersions,
    permission: PERM.searchAppConfigsApiV1AdminAppConfigsGet,
    group: 'configs',
  },

  // MARKETING domain
  {
    title: 'Banners',
    titleKey: 'layout:header.items.marketing.banners',
    path: paths.marketing.banner.root,
    permission: PERM.searchUiComponentConfigsApiV1AdminUiComponentConfigsGet,
    group: 'marketing',
  },
  {
    title: 'Discount codes',
    titleKey: 'layout:header.items.marketing.discount-code',
    path: paths.marketing.discountCode.root,
    permission: PERM.searchOtcDiscountsApiV1AdminOtcDiscountsGet,
    group: 'marketing',
  },
  {
    title: 'Gift codes',
    titleKey: 'layout:header.items.marketing.gift-codes',
    path: paths.marketing.giftCodes,
    permission: PERM.searchGiftCodeCampaignsApiV1AdminMarketingGiftCodeCampaignsGet,
    group: 'marketing',
  },
  {
    title: 'Campaigns',
    titleKey: 'layout:header.items.marketing.campaigns',
    path: paths.marketing.campaigns,
    permission: PERM.searchCampaignsApiV1AdminMarketingCampaignsGet,
    group: 'marketing',
  },

  // CONTENT domain
  {
    title: 'Media files',
    titleKey: 'layout:header.items.content.files',
    path: paths.content.files.root,
    permission: PERM.searchContentFilesApiV1AdminContentFilesGet,
    group: 'content',
  },
  {
    title: 'Categories',
    titleKey: 'layout:header.items.content.categories',
    path: paths.content.categories.root,
    permission: PERM.searchCoinCategoriesApiV1AdminContentCategoriesGet,
    group: 'content',
  },
  {
    title: 'Create category',
    titleKey: 'common:content.create-category',
    path: paths.content.categories.create,
    permission: PERM.createCoinCategoryApiV1AdminContentCategoriesPost,
    group: 'content',
  },
  {
    title: 'Articles',
    titleKey: 'layout:header.items.content.articles',
    path: paths.content.articles.root,
    permission: PERM.searchCoinArticlesApiV1AdminContentArticlesGet,
    group: 'content',
  },
  {
    title: 'Create article',
    titleKey: 'common:content.create-article',
    path: paths.content.articles.create,
    permission: PERM.createCoinArticleApiV1AdminContentArticlesPost,
    group: 'content',
  },
  {
    title: 'FAQs',
    titleKey: 'layout:header.items.content.faqs',
    path: paths.content.faqs.root,
    permission: PERM.searchCoinFaqsApiV1AdminContentFaqsGet,
    group: 'content',
  },
  {
    title: 'Coin descriptions',
    titleKey: 'layout:header.items.content.descriptions',
    path: paths.content.descriptions.root,
    permission: PERM.searchCoinDescriptionsApiV1AdminContentDescriptionsGet,
    group: 'content',
  },
  {
    title: 'Create coin description',
    titleKey: 'common:content.create-description',
    path: paths.content.descriptions.create,
    permission: PERM.createCoinDescriptionApiV1AdminContentDescriptionsPost,
    group: 'content',
  },
  {
    title: 'Site content',
    titleKey: 'layout:header.items.content.site',
    path: paths.content.site.root,
    permission: PERM.searchSiteContentsApiV1AdminContentSiteGet,
    group: 'content',
  },

  // DELIVERY domain
  {
    title: 'Delivery dashboard',
    titleKey: 'layout:header.items.delivery.dashboard',
    path: paths.delivery.root,
    permission: PERM.searchDeliveryOrdersApiV1AdminDeliveryOrdersGet,
    group: 'delivery',
  },
  {
    title: 'Pending requests',
    titleKey: 'layout:header.items.delivery.pending-requests',
    path: paths.delivery.pendingRequest,
    permission: PERM.searchDeliveryOrdersApiV1AdminDeliveryOrdersGet,
    group: 'delivery',
  },
  {
    title: 'History',
    titleKey: 'layout:header.items.delivery.history',
    path: paths.delivery.history,
    // Two independent tabs — the route takes either one, so the entry does too.
    sections: [
      PERM.searchVaultOperationsApiV1AdminDeliveryVaultsVaultUuidOperationsGet,
      PERM.searchVaultTransfersApiV1AdminDeliveryTransfersGet,
    ],
    group: 'delivery',
  },
  {
    title: 'Vaults',
    titleKey: 'layout:header.items.delivery.vaults',
    path: paths.delivery.vaults.root,
    permission: PERM.searchVaultsApiV1AdminDeliveryVaultsGet,
    group: 'delivery',
  },
  {
    title: 'Delivery settings',
    titleKey: 'layout:header.items.delivery.settings',
    path: paths.delivery.settings,
    permission: PERM.searchProductsApiV1AdminDeliveryProductsGet,
    group: 'delivery',
  },
];
