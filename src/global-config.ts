import packageJson from '../package.json';

// ----------------------------------------------------------------------

export type ConfigValue = {
  appName: string;
  appVersion: string;
  serverUrl: string;
  assetsDir: string;
  auth: {
    skip: boolean;
    redirectPath: string;
  };
  usdtPrecision: string;
  metalPrecision: string;
};

// ----------------------------------------------------------------------

export const CONFIG: ConfigValue = {
  appName: 'Nargold',
  appVersion: packageJson.version,
  serverUrl: import.meta.env.VITE_SERVER_URL ?? '',
  assetsDir: import.meta.env.VITE_ASSETS_DIR ?? '',
  auth: {
    skip: false,
    redirectPath: '',
  },
  // TODO: need to convert the precision into a dynamic value that came from backend
  usdtPrecision: '0.001',
  // Last-resort precision for a DERIVED gram figure (معادل عیار), used only when
  // neither the DTO's `metal_meta` nor the currencies config has one. Never
  // applied to a raw backend weight — those are exact and pass through untrimmed.
  // TODO: drop once every metal-bearing DTO carries `metal_meta`.
  metalPrecision: '0.001',
};
