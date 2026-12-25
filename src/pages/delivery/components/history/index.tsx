import type { FC } from 'react';

import { useState } from 'react';

import { Box, Paper, Tab, Tabs } from '@mui/material';

import { useTranslate } from '@/locales';

import { useRoles } from '@/auth/context/use-roles';
import { PERM } from '@/auth/permissions.generated';

import { EntryExitTab } from './entry-exit-tab';
import { TransferTab } from './transfer-tab';

// ─────────────────────────────────────────────────────────────────────────────
// The delivery history section, shared by the standalone page and the vault
// modal. `vaultId` is the only difference between the two:
//
//   given    → both tabs are scoped to that vault.
//   omitted  → both tabs read across every vault, newest first, and expose the
//              vault filters.
//
// The transfer tab is one server-paginated search in both modes; the entry/exit
// tab has no global endpoint and fans out over the vault list instead.
// ─────────────────────────────────────────────────────────────────────────────

export type HistoryTab = 'I/O' | 'TRANSFER';

interface HistoryContainerProps {
  /** Scope the history to one vault. Omit for the global (all-vaults) view. */
  vaultId?: string;
  /** Drop the surrounding `Paper` — the modal supplies its own surface. */
  disableSurface?: boolean;
}

export const HistoryContainer: FC<HistoryContainerProps> = ({ vaultId, disableSurface }) => {
  // ── Hooks ────────────────────────────────────────────────────────────────
  const { t } = useTranslate('common');
  const { can } = useRoles();

  // Each tab is one search endpoint — offer only the ones the admin can run.
  // The operations endpoint is per-vault, so the all-vaults mode additionally
  // needs the vault list to fan out over; without it there is nothing to query.
  const canReadOperations =
    can(PERM.searchVaultOperationsApiV1AdminDeliveryVaultsVaultUuidOperationsGet) &&
    (!!vaultId || can(PERM.searchVaultsApiV1AdminDeliveryVaultsGet));
  const canReadTransfers = can(PERM.searchVaultTransfersApiV1AdminDeliveryTransfersGet);

  // ── State ────────────────────────────────────────────────────────────────
  const [tab, setTab] = useState<HistoryTab>(canReadOperations ? 'I/O' : 'TRANSFER');

  const handleChangeTab = (next: HistoryTab) => {
    if (next === tab) return;
    setTab(next);
  };

  // A tab the user can't read falls back to the other one; holding neither
  // leaves nothing to render (the route guard already covers that case).
  const allowedTabs = ([] as HistoryTab[])
    .concat(canReadOperations ? ['I/O'] : [])
    .concat(canReadTransfers ? ['TRANSFER'] : []);
  const activeTab = allowedTabs.includes(tab) ? tab : (allowedTabs[0] ?? null);

  // ── Render ───────────────────────────────────────────────────────────────
  const content = (
    <>
      <Box>
        <Tabs
          value={activeTab ?? false}
          variant="fullWidth"
          scrollButtons="auto"
          sx={{ borderBottom: 0.5, borderColor: 'divider' }}
        >
          {canReadOperations && (
            <Tab value="I/O" label={t('entry-exit')} onClick={() => handleChangeTab('I/O')} />
          )}
          {canReadTransfers && (
            <Tab
              value="TRANSFER"
              label={t('transfer')}
              onClick={() => handleChangeTab('TRANSFER')}
            />
          )}
        </Tabs>
      </Box>

      {/* Remounting per tab keeps each tab's filters and paging independent. */}
      {activeTab === 'I/O' && <EntryExitTab vaultId={vaultId} />}
      {activeTab === 'TRANSFER' && <TransferTab vaultId={vaultId} />}
    </>
  );

  return disableSurface ? content : <Paper className="ss02">{content}</Paper>;
};

export { EntryExitTab } from './entry-exit-tab';
export { TransferDetailsModal } from './transfer-details-modal';
export { TransferTab } from './transfer-tab';
