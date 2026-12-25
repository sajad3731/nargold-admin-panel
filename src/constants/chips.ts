import type {
  CampaignPayoutStatusType,
  CampaignStatusType,
  DeliveryOrderItemStatusType,
  DeliveryOrderStatusType,
  FeatureBadgeVariantType,
  FeatureDisplayType,
  FiatDepositStatusType,
  FiatWithdrawStatusType,
  IdentifiedDepositStatusType,
  KYCAssessStatusType,
  KYCRequestStatusType,
  NargoldDomainLibModelsTypesAuthTypesActivationStatusType,
  OTCMarketStatusType,
  OTCOrderAttemptStatusType,
  OTCTradeStatusType,
  PhysicalPieceMovementType,
  PhysicalPieceStatusType,
  TradeSideType,
  UserActivationStatusType,
  VaultStatusType,
  VaultTransferStatusType,
} from '@/api/generated/api';
import type {
  InventoryEnforcementMode,
  InventoryMovementType,
  InventoryState,
} from '@/types/inventory-movement.types';
import type { ChipProps } from '@mui/material/Chip';

type TChipMapper = Pick<ChipProps, 'color' | 'label'>;

export const TradeStatusChipMapper: Record<OTCTradeStatusType, TChipMapper> = {
  INITIAL: { label: 'trade-status.INITIAL', color: 'info' },
  PENDING: { label: 'trade-status.PENDING', color: 'warning' },
  SENT: { label: 'trade-status.SENT', color: 'success' },
  AWAITING_FULFILLMENT: { label: 'trade-status.AWAITING_FULFILLMENT', color: 'secondary' },
  COMPLETED: { label: 'trade-status.COMPLETED', color: 'success' },
  INCOMPLETE: { label: 'trade-status.INCOMPLETE', color: 'error' },
  EXPIRED: { label: 'trade-status.EXPIRED', color: 'default' },
  FAILED: { label: 'trade-status.FAILED', color: 'error' },
  OPEN: { label: 'trade-status.OPEN', color: 'primary' },
  CANCELED: { label: 'trade-status.CANCELED', color: 'default' },
};

export const NotificationStatusChipMapper: Record<
  NargoldDomainLibModelsTypesAuthTypesActivationStatusType,
  TChipMapper
> = {
  ACTIVE: { label: 'active', color: 'success' },
  INACTIVE: { label: 'not-active', color: 'error' },
};

export const UserActivationStatusChipMapper: Record<UserActivationStatusType, TChipMapper> = {
  ACTIVE: { label: 'user-status.ACTIVE', color: 'success' },
  INACTIVE: { label: 'user-status.INACTIVE', color: 'warning' },
  BLOCKED: { label: 'user-status.BLOCKED', color: 'error' },
};

export const KycAccessStatusChipMapper: Record<KYCAssessStatusType, TChipMapper> = {
  APPROVED: { label: 'kyc-assess-type.APPROVED', color: 'success' },
  PENDING: { label: 'kyc-assess-type.PENDING', color: 'warning' },
  REJECTED: { label: 'kyc-assess-type.REJECTED', color: 'error' },
};

export const FiatWithdrawStatusChipMapper: Record<FiatWithdrawStatusType, TChipMapper> = {
  INITIATED: { label: 'withdraw-statuses.INITIATED', color: 'default' },
  PENDING: { label: 'withdraw-statuses.PENDING', color: 'warning' },
  SENT: { label: 'withdraw-statuses.SENT', color: 'black' },
  SUCCESSFUL: { label: 'withdraw-statuses.SUCCESSFUL', color: 'success' },
  FAILED: { label: 'withdraw-statuses.FAILED', color: 'error' },
  REVERSED: { label: 'withdraw-statuses.REVERSED', color: 'info' },
  WAITING_FOR_ADMIN_APPROVAL: {
    label: 'withdraw-statuses.WAITING_FOR_ADMIN_APPROVAL',
    color: 'warning',
  },
  ADMIN_APPROVED: { label: 'withdraw-statuses.ADMIN_APPROVED', color: 'success' },
  ADMIN_REJECTED: { label: 'withdraw-statuses.ADMIN_REJECTED', color: 'error' },
};

export const IdentifiedDepositStatusChipMapper: Record<IdentifiedDepositStatusType, TChipMapper> = {
  UNASSIGNED: { label: 'identified-deposit-statuses.UNASSIGNED', color: 'default' },
  ASSIGNED: { label: 'identified-deposit-statuses.ASSIGNED', color: 'success' },
  IGNORED: { label: 'identified-deposit-statuses.IGNORED', color: 'error' },
  DUPLICATE: { label: 'identified-deposit-statuses.DUPLICATE', color: 'warning' },
  REVERSED: { label: 'identified-deposit-statuses.REVERSED', color: 'info' },
};

export const DepositStatusChipMapper: Record<FiatDepositStatusType, TChipMapper> = {
  PENDING: { label: 'deposit-statuses.PENDING', color: 'warning' },
  SUCCESSFUL: { label: 'deposit-statuses.SUCCESSFUL', color: 'success' },
  FAILED: { label: 'deposit-statuses.FAILED', color: 'error' },
  WAITING_FOR_ADMIN_APPROVAL: {
    label: 'deposit-statuses.WAITING_FOR_ADMIN_APPROVAL',
    color: 'warning',
  },
  ADMIN_APPROVED: { label: 'deposit-statuses.ADMIN_APPROVED', color: 'success' },
  ADMIN_REJECTED: { label: 'deposit-statuses.ADMIN_REJECTED', color: 'error' },
  REVERSED_BY_BANK: { label: 'deposit-statuses.REVERSED_BY_BANK', color: 'info' },
};

export const BooleanChipMapper: Record<string, TChipMapper> = {
  true: { label: 'active', color: 'success' },
  false: { label: 'not-active', color: 'error' },
};

export const KycStatusChipMapper: Record<KYCRequestStatusType, TChipMapper> = {
  INITIATED: { label: 'kyc-statuses.INITIATED', color: 'default' },
  PROCESSED: { label: 'kyc-statuses.PROCESSED', color: 'info' },
  ENQUEUED: { label: 'kyc-statuses.ENQUEUED', color: 'primary' },
  FAILED: { label: 'kyc-statuses.FAILED', color: 'error' },
  CANCELED: { label: 'kyc-statuses.CANCELED', color: 'error' },
  PENDING: { label: 'kyc-statuses.PENDING', color: 'warning' },
  APPROVED: { label: 'kyc-statuses.APPROVED', color: 'success' },
};

export const MarketStatusChipMapper: Record<OTCMarketStatusType, TChipMapper> = {
  ACTIVE: { label: 'market-status.ACTIVE', color: 'success' },
  INACTIVATED_BY_ADMIN: { label: 'market-status.INACTIVATED_BY_ADMIN', color: 'error' },
  INACTIVATED_BY_PLATFORM: { label: 'market-status.INACTIVATED_BY_PLATFORM', color: 'warning' },
};

export const FeatureStatusChipMapper: Record<FeatureDisplayType, TChipMapper> = {
  DISABLED: { label: 'feature-display-types.DISABLED', color: 'error' },
  HIDDEN: { label: 'feature-display-types.HIDDEN', color: 'default' },
  VISIBLE: { label: 'feature-display-types.VISIBLE', color: 'success' },
};

export const MovementTypeChipMapper: Record<InventoryMovementType, TChipMapper> = {
  TRADE_FILL: { label: 'inventory.movement-types.TRADE_FILL', color: 'info' },
  REBALANCE_TOPUP: { label: 'inventory.movement-types.REBALANCE_TOPUP', color: 'success' },
  REBALANCE_WITHDRAWAL: {
    label: 'inventory.movement-types.REBALANCE_WITHDRAWAL',
    color: 'warning',
  },
  INITIAL_SEED: { label: 'inventory.movement-types.INITIAL_SEED', color: 'secondary' },
  CORRECTION: { label: 'inventory.movement-types.CORRECTION', color: 'default' },
};

export const InventoryStateChipMapper: Record<Partial<InventoryState>, TChipMapper> = {
  OK: { label: 'inventory.states.OK', color: 'default' },
  WARN: { label: 'inventory.states.WARN', color: 'warning' },
  ALERT: { label: 'inventory.states.ALERT', color: 'error' },
  NEGATIVE: { label: 'inventory.states.NEGATIVE', color: 'error' },
  UNTRACKED: { label: 'inventory.states.OK', color: 'default' },
};

export const EnforcementModeChipMapper: Record<InventoryEnforcementMode, TChipMapper> = {
  ALERT_ONLY: { label: 'inventory.enforcement-modes.ALERT_ONLY', color: 'default' },
  BLOCK_ON_EMPTY: { label: 'inventory.enforcement-modes.BLOCK_ON_EMPTY', color: 'error' },
};

export const TrackMovementsChipMapper: Record<'true' | 'false', TChipMapper> = {
  true: { label: 'active', color: 'success' },
  false: { label: 'not-active', color: 'default' },
};

export const SideChipMapper: Record<TradeSideType, TChipMapper> = {
  BUY: { label: 'trade-sides.BUY', color: 'success' },
  SELL: { label: 'trade-sides.SELL', color: 'error' },
};

export const AttemptStatusChipMapper: Record<OTCOrderAttemptStatusType, TChipMapper> = {
  INITIAL: { label: 'attempt-status.INITIAL', color: 'info' },
  PENDING: { label: 'attempt-status.PENDING', color: 'warning' },
  SENT: { label: 'attempt-status.SENT', color: 'warning' },
  FULL_FILLED: { label: 'attempt-status.FULL_FILLED', color: 'success' },
  INCOMPLETE: { label: 'attempt-status.INCOMPLETE', color: 'error' },
  FAILED: { label: 'attempt-status.FAILED', color: 'error' },
  CANCELED: { label: 'attempt-status.CANCELED', color: 'default' },
};

// Independent content flags (rendered conditionally, not an enum lookup).
export const ContentFlagChipMapper: Record<string, TChipMapper> = {
  published: { label: 'content.is-published', color: 'success' },
  featured: { label: 'content.is-featured', color: 'warning' },
  deleted: { label: 'content.deleted', color: 'error' },
};

export const FeatureVariantsChipMapper: Record<FeatureBadgeVariantType, TChipMapper> = {
  DEFAULT: { label: 'feature-badge-variants.DEFAULT', color: 'default' },
  PRIMARY: { label: 'feature-badge-variants.PRIMARY', color: 'primary' },
  SECONDARY: { label: 'feature-badge-variants.SECONDARY', color: 'secondary' },
  SUCCESS: { label: 'feature-badge-variants.SUCCESS', color: 'success' },
  WARNING: { label: 'feature-badge-variants.WARNING', color: 'warning' },
  DANGER: { label: 'feature-badge-variants.DANGER', color: 'error' },
  INFO: { label: 'feature-badge-variants.INFO', color: 'info' },
};

export const DeliveryStatusChipMapper: Record<DeliveryOrderStatusType, TChipMapper> = {
  READY_FOR_PICKUP: { label: 'delivery-status-types.READY_FOR_PICKUP', color: 'default' },
  APPROVED: { label: 'delivery-status-types.APPROVED', color: 'success' },
  REJECTED: { label: 'delivery-status-types.REJECTED', color: 'error' },
  SUBMITTED: { label: 'delivery-status-types.SUBMITTED', color: 'warning' },
  PREPARING: { label: 'delivery-status-types.PREPARING', color: 'info' },
  SHIPPED: { label: 'delivery-status-types.SHIPPED', color: 'secondary' },
  DELIVERED: { label: 'delivery-status-types.DELIVERED', color: 'primary' },
  CANCELED: { label: 'delivery-status-types.CANCELED', color: 'error' },
  RETURNED: { label: 'delivery-status-types.RETURNED', color: 'error' },
};

export const DeliveryOrderItemStatusChipMapper: Record<DeliveryOrderItemStatusType, TChipMapper> = {
  AWAITING_ASSIGNMENT: {
    label: 'delivery-order-item-status-types.AWAITING_ASSIGNMENT',
    color: 'warning',
  },
  PARTIALLY_ASSIGNED: {
    label: 'delivery-order-item-status-types.PARTIALLY_ASSIGNED',
    color: 'info',
  },
  ASSIGNED: { label: 'delivery-order-item-status-types.ASSIGNED', color: 'success' },
  HANDED_OVER: { label: 'delivery-order-item-status-types.HANDED_OVER', color: 'primary' },
  CANCELED: { label: 'delivery-order-item-status-types.CANCELED', color: 'error' },
};

export const VaultsStatusChipMapper: Record<VaultStatusType, TChipMapper> = {
  ACTIVE: { label: 'vaults-status-types.ACTIVE', color: 'success' },
  COMING_SOON: { label: 'vaults-status-types.COMING_SOON', color: 'info' },
  INACTIVE: { label: 'vaults-status-types.INACTIVE', color: 'error' },
};

export const PieceMovementTypeChipMapper: Record<PhysicalPieceMovementType, TChipMapper> = {
  INTAKE: { label: 'piece-movement-types.INTAKE', color: 'success' },
  RESERVE: { label: 'piece-movement-types.RESERVE', color: 'warning' },
  RELEASE: { label: 'piece-movement-types.RELEASE', color: 'info' },
  HANDOVER: { label: 'piece-movement-types.HANDOVER', color: 'primary' },
  TRANSFER_OUT: { label: 'piece-movement-types.TRANSFER_OUT', color: 'error' },
  TRANSFER_IN: { label: 'piece-movement-types.TRANSFER_IN', color: 'success' },
  CORRECTION: { label: 'piece-movement-types.CORRECTION', color: 'secondary' },
  INSPECTION_ADJUST: { label: 'piece-movement-types.INSPECTION_ADJUST', color: 'default' },
};

export const VaultTransferStatusChipMapper: Record<VaultTransferStatusType, TChipMapper> = {
  PENDING: { label: 'vault-transfer-status-types.PENDING', color: 'warning' },
  IN_TRANSIT: { label: 'vault-transfer-status-types.IN_TRANSIT', color: 'info' },
  RECEIVED: { label: 'vault-transfer-status-types.RECEIVED', color: 'success' },
  CANCELED: { label: 'vault-transfer-status-types.CANCELED', color: 'error' },
};

export const PhysicalPieceStatusChipMapper: Record<PhysicalPieceStatusType, TChipMapper> = {
  INITIATE: { label: 'physical-piece-status-type.INITIATE', color: 'secondary' },
  IN_STOCK: { label: 'physical-piece-status-type.IN_STOCK', color: 'success' },
  RESERVED: { label: 'physical-piece-status-type.RESERVED', color: 'warning' },
  IN_TRANSIT: { label: 'physical-piece-status-type.IN_TRANSIT', color: 'info' },
  HANDED_OVER: { label: 'physical-piece-status-type.HANDED_OVER', color: 'default' },
};

export const CampaignStatusChipMapper: Record<CampaignStatusType, TChipMapper> = {
  ACTIVE: { label: 'gift.statuses.ACTIVE', color: 'success' },
  INACTIVE: { label: 'gift.statuses.INACTIVE', color: 'default' },
};

// A payout is either paid or taken back — a reversal leaves the row in place, so
// the status is the only thing separating money the user kept from money undone.
export const CampaignPayoutStatusChipMapper: Record<CampaignPayoutStatusType, TChipMapper> = {
  COMPLETED: { label: 'gift.payout-statuses.COMPLETED', color: 'success' },
  REVERSED: { label: 'gift.payout-statuses.REVERSED', color: 'error' },
};
