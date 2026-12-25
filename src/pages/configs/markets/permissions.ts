import { PERM } from '@/auth/permissions.generated';

// ----------------------------------------------------------------------
// The market wizard is one flow that writes to three different resources, and
// each write picks create-or-update at submit time from what already exists for
// the currency pair. Guarding the entry point on the market-config write alone
// let a partially-authorised role open the wizard, create the market, and then
// fail on the fee config — leaving a market with no fees behind. Both branches
// of every write are listed here so the flow is offered only to a role that can
// finish it, whichever branch it takes.

const FEE_CONFIG_WRITES = [
  PERM.createOtcFeeConfigApiV1AdminOtcFeeConfigsPost,
  PERM.updateOtcFeeConfigApiV1AdminOtcFeeConfigsOtcFeeConfigUuidPut,
] as const;

const PROVISION_WRITES = [
  PERM.createMarketProvisionApiV1AdminPriceProvisionsPost,
  PERM.updateMarketProvisionApiV1AdminPriceProvisionsMarketProvisionUuidPut,
] as const;

/** Everything `pages/configs/markets/create` writes on submit. */
export const MARKET_CREATE_PERMS = [
  PERM.createOtcMarketConfigApiV1AdminOtcMarketConfigsPost,
  ...FEE_CONFIG_WRITES,
  ...PROVISION_WRITES,
];

/** Everything `pages/configs/markets/edit` writes on submit. */
export const MARKET_EDIT_PERMS = [
  PERM.updateOtcMarketConfigApiV1AdminOtcMarketConfigsOtcMarketConfigUuidPatch,
  ...FEE_CONFIG_WRITES,
  ...PROVISION_WRITES,
];
