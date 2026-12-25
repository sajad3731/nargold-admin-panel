import type { NavItemDataProps, NavMainProps } from './dashboard/types';

import { paths } from '@/routes/paths';

import { useTranslate } from '@/locales';

import { useRoles } from '@/auth/context/use-roles';
import { PERM, type Permission } from '@/auth/permissions.generated';
import { type Domain } from '@/auth/roles';

// ----------------------------------------------------------------------

export const UseNavData = () => {
  const { t } = useTranslate('layout');
  const { can, canReadDomain } = useRoles();

  // A nav item is visible when its exact `perm` is held (preferred), or — when no
  // `perm` is set — when the user can read its `domain`. Mirrors the route guards.
  const canSee = (item: { domain?: Domain; perm?: Permission; anyPerm?: Permission[] }) => {
    if (item.anyPerm) return item.anyPerm.some(can);
    return item.perm ? can(item.perm) : !item.domain || canReadDomain(item.domain);
  };

  // Each entry carries the exact `perm` that matches the route-level PermGuard in
  // src/routes/sections/dashboard.tsx, so the nav never offers a 403 dead-end.
  const navData: NavMainProps['data'] = [
    {
      title: t('header.items.users'),
      path: paths.users.root,
      perm: PERM.searchUsersApiV1AdminUsersGet,
    },
    // {
    //   title: t('header.items.authentication'),
    //   path: paths.kyc.root,
    //   perm: PERM.searchKycRequestsApiV1AdminKycRequestsGet,
    // },
    {
      title: t('header.items.verification.root'),
      path: paths.verification.root,
      deepMatch: true,
      children: [
        {
          items: [
            {
              title: t('header.items.verification.kyc'),
              path: paths.verification.kyc,
              domain: 'user',
              perm: PERM.searchKycRequestsApiV1AdminKycRequestsGet,
            },
            // {
            //   title: t('header.items.verification.kyb'),
            //   path: paths.verification.kyb,
            //   domain: 'user',
            //   perm: PERM.userSearchLegalIdentityRequests,
            // },
          ],
        },
      ],
    },
    {
      title: t('header.items.financial-management.root'),
      path: paths.financial.root,
      children: [
        {
          items: [
            {
              title: t('header.items.financial-management.account-to-account'),
              path: paths.financial.accountToAccount,
              perm: PERM.searchFiatDepositsApiV1AdminFiatDepositsGet,
            },
            {
              title: t('header.items.financial-management.card-to-card'),
              path: paths.financial.cardToCard,
              perm: PERM.searchFiatDepositsApiV1AdminFiatDepositsGet,
            },
            {
              title: t('header.items.financial-management.toman-withdraw'),
              path: paths.financial.tomanWithdraw,
              perm: PERM.searchFiatWithdrawalsApiV1AdminFiatWithdrawalsGet,
            },
            {
              title: t('header.items.financial-management.unassigned-payments'),
              path: paths.financial.unassignedPayments,
              perm: PERM.searchIdentifiedDepositsApiV1AdminFiatIdentifiedDepositsGet,
            },
            // {
            //   title: t('header.items.financial-management.asset-management'),
            //   path: paths.financial.root,
            // },
            {
              title: t('header.items.financial-management.inventory'),
              path: paths.financial.inventory.root,
              perm: PERM.getInventoryDashboardApiV1AdminOtcInventoryDashboardGet,
            },
            {
              title: t('header.items.financial-management.otc'),
              path: paths.financial.otc.settlements,
              perm: PERM.searchOtcTradesApiV1AdminOtcTradesGet,
            },
          ],
        },
      ],
    },
    {
      title: t('header.items.configs.root'),
      path: paths.configs.root,
      children: [
        {
          items: [
            {
              title: t('header.items.configs.notifications'),
              path: paths.configs.notifications,
              perm: PERM.searchNotificationConfigsApiV1AdminNotificationConfigsGet,
            },
            {
              title: t('header.items.configs.features'),
              path: paths.configs.features,
              perm: PERM.searchFeaturesApiV1AdminFeaturesGet,
            },
            {
              title: t('header.items.configs.app-versions'),
              path: paths.configs.appVersions,
              perm: PERM.searchAppConfigsApiV1AdminAppConfigsGet,
            },
            {
              title: t('header.items.configs.markets'),
              path: paths.configs.markets.root,
              perm: PERM.searchOtcMarketConfigsApiV1AdminOtcMarketConfigsGet,
            },
            {
              title: t('header.items.configs.kyc-limitations'),
              path: paths.configs.kycLimitations,
              perm: PERM.searchKycLimitationConfigsApiV1AdminFiatKycLimitationConfigsGet,
            },
            {
              title: t('header.items.configs.platform-bank-accounts'),
              path: paths.configs.platformBankAccounts,
              perm: PERM.searchPlatformBankAccountConfigsApiV1AdminFiatPlatformBankAccountConfigsGet,
            },
            {
              title: t('header.items.configs.fiat-config'),
              path: paths.configs.fiatConfig,
              perm: PERM.searchFiatConfigsApiV1AdminFiatConfigsGet,
            },
          ],
        },
      ],
    },
    {
      title: t('header.items.marketing.root'),
      path: paths.marketing.root,
      children: [
        {
          items: [
            {
              title: t('header.items.marketing.banners'),
              path: paths.marketing.banner.root,
              perm: PERM.searchUiComponentConfigsApiV1AdminUiComponentConfigsGet,
            },
            {
              title: t('header.items.marketing.discount-code'),
              path: paths.marketing.discountCode.root,
              perm: PERM.searchOtcDiscountsApiV1AdminOtcDiscountsGet,
            },
            {
              title: t('header.items.marketing.gift-codes'),
              path: paths.marketing.giftCodes,
              perm: PERM.searchGiftCodeCampaignsApiV1AdminMarketingGiftCodeCampaignsGet,
            },
            {
              title: t('header.items.marketing.campaigns'),
              path: paths.marketing.campaigns,
              perm: PERM.searchCampaignsApiV1AdminMarketingCampaignsGet,
            },
          ],
        },
      ],
    },
    {
      title: t('header.items.content.root'),
      path: paths.content.root,
      deepMatch: true,
      children: [
        {
          items: [
            {
              title: t('header.items.content.categories'),
              path: paths.content.categories.root,
              perm: PERM.searchCoinCategoriesApiV1AdminContentCategoriesGet,
            },
            {
              title: t('header.items.content.articles'),
              path: paths.content.articles.root,
              perm: PERM.searchCoinArticlesApiV1AdminContentArticlesGet,
            },
            {
              title: t('header.items.content.faqs'),
              path: paths.content.faqs.root,
              perm: PERM.searchCoinFaqsApiV1AdminContentFaqsGet,
            },
            {
              title: t('header.items.content.descriptions'),
              path: paths.content.descriptions.root,
              perm: PERM.searchCoinDescriptionsApiV1AdminContentDescriptionsGet,
            },
            {
              title: t('header.items.content.site'),
              path: paths.content.site.root,
              perm: PERM.searchSiteContentsApiV1AdminContentSiteGet,
            },
            {
              title: t('header.items.content.files'),
              path: paths.content.files.root,
              perm: PERM.searchContentFilesApiV1AdminContentFilesGet,
            },
          ],
        },
      ],
    },
    {
      title: t('header.items.delivery.root'),
      path: paths.delivery.root,
      perm: PERM.searchDeliveryOrdersApiV1AdminDeliveryOrdersGet,
      deepMatch: true,
      children: [
        {
          items: [
            {
              title: t('header.items.delivery.dashboard'),
              path: paths.delivery.root,
              perm: PERM.searchDeliveryOrdersApiV1AdminDeliveryOrdersGet,
            },
            {
              title: t('header.items.delivery.history'),
              path: paths.delivery.history,
              anyPerm: [
                PERM.searchVaultOperationsApiV1AdminDeliveryVaultsVaultUuidOperationsGet,
                PERM.searchVaultTransfersApiV1AdminDeliveryTransfersGet,
              ],
            },
            {
              title: t('header.items.delivery.pending-requests'),
              path: paths.delivery.pendingRequest,
              perm: PERM.searchDeliveryOrdersApiV1AdminDeliveryOrdersGet,
            },
            {
              title: t('header.items.delivery.settings'),
              path: paths.delivery.settings,
              perm: PERM.searchProductsApiV1AdminDeliveryProductsGet,
            },
            {
              title: t('header.items.delivery.vaults'),
              path: paths.delivery.vaults.root,
              perm: PERM.searchVaultsApiV1AdminDeliveryVaultsGet,
            },
          ],
        },
      ],
    },
  ];

  // Drop items the user can't reach: filter sub-items by their domain, then drop
  // any top-level entry that has no visible children and no own accessible domain.
  const visibleNavData = navData.reduce<NavItemDataProps[]>((acc, item) => {
    if (item.children) {
      const groups = item.children
        .map((group) => ({
          ...group,
          items: group.items.filter(canSee),
        }))
        .filter((group) => group.items.length > 0);

      if (groups.length > 0) acc.push({ ...item, children: groups });
      return acc;
    }

    if (canSee(item)) acc.push(item);
    return acc;
  }, []);

  return { navData: visibleNavData };
};
