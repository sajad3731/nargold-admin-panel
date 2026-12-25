import type { RouteObject } from 'react-router';

import { Suspense } from 'react';
import { Outlet } from 'react-router';

import { DashboardLayout } from '@/layouts/dashboard';

import { lazyWithRetry } from '@/utils/ui';

import { SplashScreen } from '@/components/loading-screen';

import { AuthGuard, PermGuard } from '@/auth/guard';
import { PERM, type Permission } from '@/auth/permissions.generated';

import { usePathname } from '@/routes/hooks';
import { paths } from '@/routes/paths';

// ----------------------------------------------------------------------

const HomePage = lazyWithRetry(() => import('@/pages/home'));
const UsersPage = lazyWithRetry(() => import('@/pages/users'));
const UserPage = lazyWithRetry(() => import('@/pages/user'));
const KYCPage = lazyWithRetry(() => import('@/pages/verification/kyc'));
// const KYBPage = lazyWithRetry(() => import('@/pages/verification/kyb'));
const NotificationPage = lazyWithRetry(() => import('@/pages/notifications'));
const FeaturesPage = lazyWithRetry(() => import('@/pages/features'));
const BannersPage = lazyWithRetry(() => import('@/pages/marketing/banners'));
const BannerPage = lazyWithRetry(() => import('@/pages/marketing/banners/banner'));
const DiscountsPage = lazyWithRetry(() => import('@/pages/marketing/discounts'));
const GiftCodesPage = lazyWithRetry(() => import('@/pages/marketing/gift-codes'));
const CampaignsPage = lazyWithRetry(() => import('@/pages/marketing/campaigns'));
const FinancialPage = lazyWithRetry(() => import('@/pages/financial'));
const ConfigsPage = lazyWithRetry(() => import('@/pages/configs'));
const CreateMarketPage = lazyWithRetry(() => import('@/pages/configs/markets/create'));
const EditMarketPage = lazyWithRetry(() => import('@/pages/configs/markets/edit'));
const InventoryDashboardPage = lazyWithRetry(() => import('@/pages/inventory'));
const InventoryMovementsPage = lazyWithRetry(() => import('@/pages/inventory/movements'));
const InventoryConfigsPage = lazyWithRetry(() => import('@/pages/inventory/configs'));
const InventoryConfigEditPage = lazyWithRetry(() => import('@/pages/inventory/configs/edit'));
const InventoryAlertsPage = lazyWithRetry(() => import('@/pages/inventory/alerts'));
const InventoryReportsPage = lazyWithRetry(() => import('@/pages/inventory/reports'));
const OtcSettlementsPage = lazyWithRetry(() => import('@/pages/otc/settlements'));

// Content domain pages
const ContentFilesPage = lazyWithRetry(() => import('@/pages/content/content-files'));
const CoinCategoriesPage = lazyWithRetry(() => import('@/pages/content/categories'));
const CreateCoinCategoryPage = lazyWithRetry(() => import('@/pages/content/categories/create'));
const EditCoinCategoryPage = lazyWithRetry(() => import('@/pages/content/categories/edit'));
const CoinArticlesPage = lazyWithRetry(() => import('@/pages/content/articles'));
const CreateCoinArticlePage = lazyWithRetry(() => import('@/pages/content/articles/create'));
const EditCoinArticlePage = lazyWithRetry(() => import('@/pages/content/articles/edit'));
const CoinFaqsPage = lazyWithRetry(() => import('@/pages/content/faqs'));
const CoinDescriptionsPage = lazyWithRetry(() => import('@/pages/content/descriptions'));
const CreateCoinDescriptionPage = lazyWithRetry(
  () => import('@/pages/content/descriptions/create')
);
const EditCoinDescriptionPage = lazyWithRetry(() => import('@/pages/content/descriptions/edit'));
const SiteContentPage = lazyWithRetry(() => import('@/pages/content/site-content'));
const DeliveryPage = lazyWithRetry(() => import('@/pages/delivery'));
const DeliveryVaultsPage = lazyWithRetry(() => import('@/pages/delivery/vaults'));
const DeliveryVaultPage = lazyWithRetry(() => import('@/pages/delivery/vaults/vault'));
const DeliverySettingsPage = lazyWithRetry(() => import('@/pages/delivery/settings'));
const DeliveryHistoryPage = lazyWithRetry(() => import('@/pages/delivery/history'));
const DeliveryPendingRequestPage = lazyWithRetry(() => import('@/pages/delivery/pending-requests'));

// ----------------------------------------------------------------------

const DashboardOutlet = () => {
  const pathname = usePathname();
  return (
    <AuthGuard>
      <DashboardLayout>
        <Suspense key={pathname} fallback={<SplashScreen />}>
          <Outlet />
        </Suspense>
      </DashboardLayout>
    </AuthGuard>
  );
};

// ----------------------------------------------------------------------

// Every route is gated on the *specific* endpoint permission it depends on
// (list = search GET, create = create POST, edit = update PATCH), so a user who
// only holds a write role in a domain can't open a read-only page, and direct-URL
// access matches the visibility of the buttons/nav links that lead there.
const guard = (perm: Permission, element: React.ReactNode) => (
  <PermGuard perm={perm}>{element}</PermGuard>
);

// ----------------------------------------------------------------------

export const dashboardRoutes: RouteObject[] = [
  {
    element: <DashboardOutlet />,
    children: [
      // Landing — the app search. No guard: it only lists what the roles can open.
      { path: paths.home, element: <HomePage /> },
      // USER domain — users, kyc, feature flags.
      {
        path: paths.users.root,
        element: guard(PERM.searchUsersApiV1AdminUsersGet, <UsersPage />),
      },
      {
        path: paths.users.details,
        element: guard(PERM.getUserApiV1AdminUsersUserUuidGet, <UserPage />),
      },
      {
        path: paths.verification.kyc,
        element: guard(PERM.searchKycRequestsApiV1AdminKycRequestsGet, <KYCPage />),
      },
      // {
      //   path: paths.verification.kyb,
      //   element: guard(PERM.userSearchLegalIdentityRequests, <KYBPage />),
      // },
      {
        path: paths.configs.features,
        element: guard(PERM.searchFeaturesApiV1AdminFeaturesGet, <FeaturesPage />),
      },
      // FIAT domain — deposits/withdrawals + fiat-related configs
      {
        path: paths.financial.root,
        element: guard(
          PERM.searchFiatDepositsApiV1AdminFiatDepositsGet,
          <FinancialPage selectedTab="ACCOUNT_TO_ACCOUNT" />
        ),
      },
      {
        path: paths.financial.accountToAccount,
        element: guard(
          PERM.searchFiatDepositsApiV1AdminFiatDepositsGet,
          <FinancialPage selectedTab="ACCOUNT_TO_ACCOUNT" />
        ),
      },
      {
        path: paths.financial.cardToCard,
        element: guard(
          PERM.searchFiatDepositsApiV1AdminFiatDepositsGet,
          <FinancialPage selectedTab="CARD_TO_CARD" />
        ),
      },
      {
        path: paths.financial.tomanWithdraw,
        element: guard(
          PERM.searchFiatWithdrawalsApiV1AdminFiatWithdrawalsGet,
          <FinancialPage selectedTab="RIAL_WITHDRAWAL" />
        ),
      },
      {
        path: paths.financial.unassignedPayments,
        element: guard(
          PERM.searchIdentifiedDepositsApiV1AdminFiatIdentifiedDepositsGet,
          <FinancialPage selectedTab="UNASSIGNED_PAYMENTS" />
        ),
      },
      {
        path: paths.configs.kycLimitations,
        element: guard(
          PERM.searchKycLimitationConfigsApiV1AdminFiatKycLimitationConfigsGet,
          <ConfigsPage selectedTab="KYC" />
        ),
      },
      {
        path: paths.configs.fiatConfig,
        element: guard(
          PERM.searchFiatConfigsApiV1AdminFiatConfigsGet,
          <ConfigsPage selectedTab="DEPOSIT_WITHDRAW" />
        ),
      },
      {
        path: paths.configs.platformBankAccounts,
        element: guard(
          PERM.searchPlatformBankAccountConfigsApiV1AdminFiatPlatformBankAccountConfigsGet,
          <ConfigsPage selectedTab="PLATFORM_BANK_ACCOUNT" />
        ),
      },
      // OTC domain — inventory, settlements, market configs
      {
        path: paths.financial.inventory.root,
        element: guard(
          PERM.getInventoryDashboardApiV1AdminOtcInventoryDashboardGet,
          <InventoryDashboardPage />
        ),
      },
      {
        path: paths.financial.inventory.movements,
        element: guard(
          PERM.searchOtcProviderInventoryMovementsApiV1AdminOtcProviderInventoryMovementsGet,
          <InventoryMovementsPage />
        ),
      },
      {
        path: paths.financial.inventory.configs.root,
        element: guard(
          PERM.searchOtcProviderInventoryConfigsApiV1AdminOtcProviderInventoryConfigsGet,
          <InventoryConfigsPage />
        ),
      },
      {
        path: paths.financial.inventory.configs.edit,
        element: guard(
          PERM.updateOtcProviderInventoryConfigApiV1AdminOtcProviderInventoryConfigsOtcProviderInventoryConfigUuidPut,
          <InventoryConfigEditPage />
        ),
      },
      {
        path: paths.financial.inventory.alerts,
        element: guard(
          PERM.getInventoryAlertsApiV1AdminOtcInventoryAlertsGet,
          <InventoryAlertsPage />
        ),
      },
      {
        path: paths.financial.inventory.reports,
        element: guard(
          PERM.getInventoryPnlReportApiV1AdminOtcInventoryPnlReportGet,
          <InventoryReportsPage />
        ),
      },
      {
        path: paths.financial.otc.settlements,
        element: guard(PERM.searchOtcTradesApiV1AdminOtcTradesGet, <OtcSettlementsPage />),
      },
      {
        path: paths.configs.markets.root,
        element: guard(
          PERM.searchOtcMarketConfigsApiV1AdminOtcMarketConfigsGet,
          <ConfigsPage selectedTab="MARKETS" />
        ),
      },
      {
        path: paths.configs.markets.create,
        element: guard(
          PERM.createOtcMarketConfigApiV1AdminOtcMarketConfigsPost,
          <CreateMarketPage />
        ),
      },
      {
        path: paths.configs.markets.edit,
        element: guard(
          PERM.updateOtcMarketConfigApiV1AdminOtcMarketConfigsOtcMarketConfigUuidPatch,
          <EditMarketPage />
        ),
      },
      // NOTIFICATION domain
      {
        path: paths.configs.notifications,
        element: guard(
          PERM.searchNotificationConfigsApiV1AdminNotificationConfigsGet,
          <NotificationPage />
        ),
      },
      // ADMIN domain — app configs + banners (ui-component-configs)
      {
        path: paths.configs.root,
        element: guard(
          PERM.searchAppConfigsApiV1AdminAppConfigsGet,
          <ConfigsPage selectedTab="APP" />
        ),
      },
      {
        path: paths.configs.appVersions,
        element: guard(
          PERM.searchAppConfigsApiV1AdminAppConfigsGet,
          <ConfigsPage selectedTab="APP" />
        ),
      },
      // MARKETING domain
      {
        path: paths.marketing.banner.root,
        element: guard(
          PERM.searchUiComponentConfigsApiV1AdminUiComponentConfigsGet,
          <BannersPage />
        ),
      },
      {
        path: paths.marketing.banner.details,
        element: guard(
          PERM.getUiComponentConfigApiV1AdminUiComponentConfigsUiComponentConfigUuidGet,
          <BannerPage />
        ),
      },
      {
        path: paths.marketing.discountCode.root,
        element: guard(PERM.searchOtcDiscountsApiV1AdminOtcDiscountsGet, <DiscountsPage />),
      },
      {
        path: paths.marketing.giftCodes,
        element: guard(
          PERM.searchGiftCodeCampaignsApiV1AdminMarketingGiftCodeCampaignsGet,
          <GiftCodesPage />
        ),
      },
      {
        // The page is nothing but the campaign list, so its read endpoint is
        // the whole screen's permission — the create/edit/audience actions
        // inside it carry their own `Can` guards.
        path: paths.marketing.campaigns,
        element: guard(PERM.searchCampaignsApiV1AdminMarketingCampaignsGet, <CampaignsPage />),
      },
      // CONTENT domain
      {
        path: paths.content.files.root,
        element: guard(PERM.searchContentFilesApiV1AdminContentFilesGet, <ContentFilesPage />),
      },
      {
        path: paths.content.categories.root,
        element: guard(
          PERM.searchCoinCategoriesApiV1AdminContentCategoriesGet,
          <CoinCategoriesPage />
        ),
      },
      {
        path: paths.content.categories.create,
        element: guard(
          PERM.createCoinCategoryApiV1AdminContentCategoriesPost,
          <CreateCoinCategoryPage />
        ),
      },
      {
        path: paths.content.categories.edit,
        element: guard(
          PERM.updateCoinCategoryApiV1AdminContentCategoriesCategoryUuidPatch,
          <EditCoinCategoryPage />
        ),
      },
      {
        path: paths.content.articles.root,
        element: guard(PERM.searchCoinArticlesApiV1AdminContentArticlesGet, <CoinArticlesPage />),
      },
      {
        path: paths.content.articles.create,
        element: guard(
          PERM.createCoinArticleApiV1AdminContentArticlesPost,
          <CreateCoinArticlePage />
        ),
      },
      {
        path: paths.content.articles.edit,
        element: guard(
          PERM.updateCoinArticleApiV1AdminContentArticlesArticleUuidPatch,
          <EditCoinArticlePage />
        ),
      },
      {
        path: paths.content.faqs.root,
        element: guard(PERM.searchCoinFaqsApiV1AdminContentFaqsGet, <CoinFaqsPage />),
      },
      {
        path: paths.content.descriptions.root,
        element: guard(
          PERM.searchCoinDescriptionsApiV1AdminContentDescriptionsGet,
          <CoinDescriptionsPage />
        ),
      },
      {
        path: paths.content.descriptions.create,
        element: guard(
          PERM.createCoinDescriptionApiV1AdminContentDescriptionsPost,
          <CreateCoinDescriptionPage />
        ),
      },
      {
        path: paths.content.descriptions.edit,
        element: guard(
          PERM.updateCoinDescriptionApiV1AdminContentDescriptionsDescriptionUuidPatch,
          <EditCoinDescriptionPage />
        ),
      },
      {
        path: paths.content.site.root,
        element: guard(PERM.searchSiteContentsApiV1AdminContentSiteGet, <SiteContentPage />),
      },
      // DELIVERY domain
      {
        path: paths.delivery.root,
        element: guard(PERM.searchDeliveryOrdersApiV1AdminDeliveryOrdersGet, <DeliveryPage />),
      },
      {
        path: paths.delivery.vaults.root,
        element: guard(PERM.searchVaultsApiV1AdminDeliveryVaultsGet, <DeliveryVaultsPage />),
      },
      {
        path: paths.delivery.vaults.details,
        element: guard(PERM.getVaultApiV1AdminDeliveryVaultsVaultUuidGet, <DeliveryVaultPage />),
      },
      {
        path: paths.delivery.settings,
        element: guard(PERM.searchProductsApiV1AdminDeliveryProductsGet, <DeliverySettingsPage />),
      },
      {
        // Two independent tabs — either one is enough to make the page useful,
        // and the container hides the tab whose search the user can't run.
        path: paths.delivery.history,
        element: (
          <PermGuard
            anyOf={[
              PERM.searchVaultOperationsApiV1AdminDeliveryVaultsVaultUuidOperationsGet,
              PERM.searchVaultTransfersApiV1AdminDeliveryTransfersGet,
            ]}
          >
            <DeliveryHistoryPage />
          </PermGuard>
        ),
      },
      {
        path: paths.delivery.pendingRequest,
        element: guard(
          PERM.searchDeliveryOrdersApiV1AdminDeliveryOrdersGet,
          <DeliveryPendingRequestPage />
        ),
      },
    ],
  },
];
