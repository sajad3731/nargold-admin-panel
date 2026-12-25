const ROOTS = {
  USERS: '/users',
  VERIFICATION: '/verification',
  FINANCIAL: '/financial',
  CONTENT: '/content',
  CONFIGS: '/configs',
  MARKETING: '/marketing',
  DELIVERY: '/delivery',
};

// ----------------------------------------------------------------------

export const paths = {
  home: '/',
  // USERS
  users: {
    root: `${ROOTS.USERS}`,
    details: `${ROOTS.USERS}/:id`,
  },
  // VERIFICATION
  verification: {
    root: `${ROOTS.VERIFICATION}`,
    kyc: `${ROOTS.VERIFICATION}/kyc`,
    kyb: `${ROOTS.VERIFICATION}/kyb`,
  },
  // FINANCIAL
  financial: {
    root: `${ROOTS.FINANCIAL}`,
    accountToAccount: `${ROOTS.FINANCIAL}/account-to-account`,
    cardToCard: `${ROOTS.FINANCIAL}/card-to-card`,
    tomanWithdraw: `${ROOTS.FINANCIAL}/toman-withdraw`,
    unassignedPayments: `${ROOTS.FINANCIAL}/unassigned-payments`,
    inventory: {
      root: `${ROOTS.FINANCIAL}/inventory`,
      movements: `${ROOTS.FINANCIAL}/inventory/movements`,
      configs: {
        root: `${ROOTS.FINANCIAL}/inventory/configs`,
        edit: `${ROOTS.FINANCIAL}/inventory/configs/:uuid`,
      },
      alerts: `${ROOTS.FINANCIAL}/inventory/alerts`,
      reports: `${ROOTS.FINANCIAL}/inventory/reports`,
    },
    otc: {
      root: `${ROOTS.FINANCIAL}/otc`,
      settlements: `${ROOTS.FINANCIAL}/otc/settlements`,
    },
  },
  // CONFIGS
  configs: {
    root: `${ROOTS.CONFIGS}`,
    notifications: `${ROOTS.CONFIGS}/notifications`,
    features: `${ROOTS.CONFIGS}/features`,
    appVersions: `${ROOTS.CONFIGS}/app-versions`,
    markets: {
      root: `${ROOTS.CONFIGS}/markets`,
      create: `${ROOTS.CONFIGS}/markets/create`,
      edit: `${ROOTS.CONFIGS}/markets/:id`,
    },
    kycLimitations: `${ROOTS.CONFIGS}/kyc-limitations`,
    networks: `${ROOTS.CONFIGS}/networks`,
    platformBankAccounts: `${ROOTS.CONFIGS}/platform-bank-accounts`,
    fiatConfig: `${ROOTS.CONFIGS}/fiat-config`,
  },
  // BANNERS
  marketing: {
    root: `${ROOTS.MARKETING}`,
    banner: {
      root: `${ROOTS.MARKETING}/banners`,
      details: `${ROOTS.MARKETING}/banners/:id`,
    },
    discountCode: {
      root: `${ROOTS.MARKETING}/discount-code`,
    },
    giftCodes: `${ROOTS.MARKETING}/gift-codes`,
    campaigns: `${ROOTS.MARKETING}/campaigns`,
  },
  // CONTENT
  content: {
    root: `${ROOTS.CONTENT}`,
    categories: {
      root: `${ROOTS.CONTENT}/categories`,
      create: `${ROOTS.CONTENT}/categories/create`,
      edit: `${ROOTS.CONTENT}/categories/:id`,
    },
    articles: {
      root: `${ROOTS.CONTENT}/articles`,
      create: `${ROOTS.CONTENT}/articles/create`,
      edit: `${ROOTS.CONTENT}/articles/:id`,
    },
    faqs: {
      root: `${ROOTS.CONTENT}/faqs`,
    },
    descriptions: {
      root: `${ROOTS.CONTENT}/descriptions`,
      create: `${ROOTS.CONTENT}/descriptions/create`,
      edit: `${ROOTS.CONTENT}/descriptions/:id`,
    },
    site: {
      root: `${ROOTS.CONTENT}/site`,
    },
    files: {
      root: `${ROOTS.CONTENT}/files`,
    },
  },
  // DELIVERY
  delivery: {
    root: `${ROOTS.DELIVERY}`,
    vaults: {
      root: `${ROOTS.DELIVERY}/vaults`,
      details: `${ROOTS.DELIVERY}/vaults/:id`,
    },
    settings: `${ROOTS.DELIVERY}/settings`,
    history: `${ROOTS.DELIVERY}/history`,
    pendingRequest: `${ROOTS.DELIVERY}/pending-request`,
  },
  // ERRORS
  errors: {
    page403: '/error/403',
    page404: '/error/404',
    page500: '/error/500',
  },
};
