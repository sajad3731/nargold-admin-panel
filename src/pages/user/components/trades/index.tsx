import type { FC } from 'react';

import { Box, Paper } from '@mui/material';

import { EmptyContent } from '@/components/empty-content';

import { useGuardedTabs } from '@/hooks/use-guarded-tabs';
import { useTabParam } from '@/hooks/use-tab-param';

import { OtcTrades } from './components/otc-trades';
import { TradesTabs } from './components/trades-tabs';
import { TRADES_PARAM, TRADES_TAB, TRADES_TABS } from './constants';

// ----------------------------------------------------------------------

interface TradesProps {
  id?: string;
}

/**
 * The «معاملات» tab of the user page. It picks a panel and nothing else — each
 * panel owns its filters, its table and its query.
 */
export const Trades: FC<TradesProps> = ({ id }) => {
  const [tab, setTab] = useTabParam(TRADES_TAB.BUY, TRADES_PARAM);

  const { tabs, activeTab } = useGuardedTabs(TRADES_TABS, tab);

  if (!activeTab)
    return (
      <Paper className="ss02">
        <EmptyContent title="no-access-section" />
      </Paper>
    );

  return (
    <Paper className="ss02">
      <Box sx={{ px: 2, pt: 2 }}>
        <TradesTabs tabs={tabs} value={activeTab} onChange={setTab} />
      </Box>

      {/* Which currency is paid and which received flips with the side, so a
          side change starts the panel over rather than carry stale filters. */}
      <OtcTrades key={activeTab} id={id} side={activeTab} />
    </Paper>
  );
};
