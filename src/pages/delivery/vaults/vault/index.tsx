import type { MetalType } from '@/api/generated/api';
import type { VaultModalMode } from '@/pages/delivery/vaults/components/modal/create';

import { ArrowLeftRight, History, Info, Pencil } from 'lucide-react';
import { type FC, useState } from 'react';
import { useSearchParams } from 'react-router';

import {
  Box,
  Button,
  IconButton,
  Stack,
  Tab,
  Tabs,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';

import { useTranslate } from '@/locales';
import { paths } from '@/routes/paths';

import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';

import { VaultModal } from '@/pages/delivery/vaults/components/modal/create';
import { useParams } from '@/routes/hooks';

import { HistoryModal } from './components/history-modal';
import { VaultInventory } from './components/tabs/inventory';
import VaultPieces from './components/tabs/pieces';
import { inventoryItemToPiecesFilters } from './components/tabs/pieces/table/url-filters';
import type { InventoryItem } from './components/tabs/use-inventory-groups';

import { useRoles } from '@/auth/context/use-roles';
import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { useVault } from '@/domains/delivery/hooks/useVault';
import { SummaryBoxes } from '../../components/summary-boxes';
import TransferModal from '../components/modal/transfer';
import { VAULT_TRANSFER_FLOW_PERMS } from '../components/modal/transfer/permissions';
import VaultRequests from './components/tabs/requests';

// ─────────────────────────────────────────────────────────────────────────────

// The page's three tabs, and the accepted values of its `?tab=` param — the
// first *visible* one is the default. Each carries the search permission its
// panel depends on, so a tab is only offered when its list can actually load.
const VAULT_TABS = [
  {
    value: 'REQUESTS',
    perm: PERM.searchDeliveryOrdersApiV1AdminDeliveryOrdersGet,
  },
  {
    value: 'INVENTORY',
    perm: PERM.searchVaultInventoryApiV1AdminDeliveryVaultsVaultUuidInventoryGet,
  },
  {
    value: 'PIECES',
    perm: PERM.searchPhysicalPiecesApiV1AdminDeliveryPhysicalPiecesGet,
  },
] as const;

type VaultTab = (typeof VAULT_TABS)[number]['value'];

const Vault: FC = () => {
  // ── State ────────────────────────────────────────────────────────────────
  const [transferOpen, setTransferOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  // The vault modal's mode is fixed before opening (no in-modal toggle).
  const [vaultModal, setVaultModal] = useState<{
    open: boolean;
    mode: VaultModalMode;
  }>({ open: false, mode: 'VIEW' });

  // ── Hooks ────────────────────────────────────────────────────────────────
  const { t } = useTranslate('common');
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { can, canAny } = useRoles();

  const visibleTabs = VAULT_TABS.filter(({ perm }) => can(perm));

  // The active tab lives in the URL: the موجودی → قطعات drill-down is a link to
  // a filtered pieces view, so it has to survive a refresh and be reachable by
  // the back button. An unknown, absent, or forbidden `tab` falls back to the
  // first one the user can see.
  const tabParam = searchParams.get('tab') as VaultTab | null;
  const tab = visibleTabs.some(({ value }) => value === tabParam)
    ? (tabParam as VaultTab)
    : visibleTabs[0]?.value;

  const handleChangeTab = (next: VaultTab) => {
    if (next === tab) return;
    // Filters belong to the drill-down that set them, not to the tab — picking a
    // tab by hand starts from a clean pieces form.
    setSearchParams(new URLSearchParams({ tab: next }));
  };

  /** موجودی row → قطعات, pre-filtered to the pieces behind that row. */
  const handleInventoryItemClick = (item: InventoryItem, metal: MetalType) => {
    const next = inventoryItemToPiecesFilters(item, metal);
    next.set('tab', 'PIECES');
    setSearchParams(next);
  };

  const { data: detail } = useVault(id);

  const TAB_LABELS: Record<VaultTab, string> = {
    REQUESTS: t('delivery-requests'),
    INVENTORY: t('vault-inventory'),
    PIECES: t('vault-pieces'),
  };

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <Stack direction="column" sx={{ width: '100%', rowGap: 4, my: 3 }}>
      <CustomBreadcrumbs
        links={[
          { name: t('in-person-delivery'), href: paths.delivery.root },
          { name: t('manage-vaults'), href: paths.delivery.vaults.root },
          { name: detail?.name || '-' },
        ]}
      />

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{
          justifyContent: 'space-between',
          alignItems: { xs: 'stretch', sm: 'center' },
          rowGap: 2,
        }}
      >
        <Stack direction="row" sx={{ alignItems: 'center', columnGap: 1 }}>
          <Typography variant="h4">{detail?.name}</Typography>
          <IconButton
            aria-label={t('vault-info')}
            onClick={() => setVaultModal({ open: true, mode: 'VIEW' })}
          >
            <Info size={20} />
          </IconButton>
        </Stack>

        <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>
          {canAny([
            PERM.searchVaultOperationsApiV1AdminDeliveryVaultsVaultUuidOperationsGet,
            PERM.searchVaultTransfersApiV1AdminDeliveryTransfersGet,
          ]) && (
            <Button
              variant="outlined"
              startIcon={<History size={16} />}
              onClick={() => setHistoryOpen(true)}
            >
              {t('history')}
            </Button>
          )}
          <Can perm={PERM.updateVaultApiV1AdminDeliveryVaultsVaultUuidPatch}>
            <Button
              variant="outlined"
              startIcon={<Pencil size={16} />}
              onClick={() => setVaultModal({ open: true, mode: 'EDIT' })}
            >
              {t('edit-vault')}
            </Button>
          </Can>
          {/* The wizard runs create → attach pieces → dispatch, so it is offered
              only when every leg of that is allowed — see VAULT_TRANSFER_FLOW_PERMS. */}
          <Can allOf={VAULT_TRANSFER_FLOW_PERMS}>
            <Button
              variant="outlined"
              startIcon={<ArrowLeftRight size={16} />}
              onClick={() => setTransferOpen(true)}
            >
              {t('transfer-between-vaults')}
            </Button>
          </Can>
        </Stack>
      </Stack>

      {/* summary cards — the boxes own the vaults-summary request, so hiding
          them is what keeps that call from firing. */}
      <Can perm={PERM.getVaultsSummaryApiV1AdminDeliveryVaultsSummaryGet}>
        <SummaryBoxes vaultId={id} />
      </Can>

      {/* tabs */}
      {!!tab && (
        <Box>
          <Tabs
            value={tab}
            variant={isMobile ? 'scrollable' : 'fullWidth'}
            scrollButtons="auto"
            sx={{ borderBottom: 0.5, borderColor: 'divider' }}
          >
            {visibleTabs.map(({ value }) => (
              <Tab
                key={value}
                value={value}
                label={TAB_LABELS[value]}
                onClick={() => handleChangeTab(value)}
              />
            ))}
          </Tabs>
        </Box>
      )}

      {tab === 'REQUESTS' && <VaultRequests />}
      {tab === 'INVENTORY' && <VaultInventory onItemClick={handleInventoryItemClick} />}
      {tab === 'PIECES' && <VaultPieces />}

      <VaultModal
        open={vaultModal.open}
        mode={vaultModal.mode}
        id={id}
        onClose={() => setVaultModal((prev) => ({ ...prev, open: false }))}
      />
      <Can allOf={VAULT_TRANSFER_FLOW_PERMS}>
        <TransferModal
          open={transferOpen}
          onClose={() => setTransferOpen(false)}
          sourceVaultId={id}
        />
      </Can>
      <HistoryModal open={historyOpen} vaultId={id} onClose={() => setHistoryOpen(false)} />
    </Stack>
  );
};

export default Vault;
