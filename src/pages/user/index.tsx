import type { TabsOwnProps } from '@mui/material';

import { type FC, useEffect } from 'react';
import {
  Copy,
  Users,
  IdCard,
  Repeat,
  CreditCard,
  ArrowRightLeft,
  SquareActivity,
  Wallet as WalletIcon,
} from 'lucide-react';

import {
  Box,
  Tab,
  Chip,
  Tabs,
  Paper,
  Stack,
  Tooltip,
  useTheme,
  Typography,
  useMediaQuery,
} from '@mui/material';

import { paths } from '@/routes/paths';
import { useParams } from '@/routes/hooks';

import { useTranslate } from '@/locales';

import { useTabParam } from '@/hooks/use-tab-param';
import { useGuardedTabs } from '@/hooks/use-guarded-tabs';
import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard';
import { useUser } from '@/domains/user/hooks/useUser';

import { EmptyContent } from '@/components/empty-content';
import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';

import { PERM } from '@/auth/permissions.generated';

import { USER_TAB, DEFAULT_USER_TAB } from './constants';
import { Trades } from './components/trades';
import { Wallet } from './components/wallet';
import { Events } from './components/events';
import { Referral } from './components/referral';
import { REFERRAL_TAB_PERMS } from './components/referral/constants';
import { GeneralInfo } from './components/general-info';
import { Transactions } from './components/transactions';
import { BankAccounts } from './components/bank-accounts';
import { TRANSACTIONS_PERMS } from './components/transactions/constants';

const User: FC = () => {
  // The tab is read from `?tab=` so the page can be opened straight onto one
  // from outside, and so a reload lands back on the tab that was being read.
  const [tab, setTab] = useTabParam(DEFAULT_USER_TAB);

  const { t } = useTranslate('common');
  const { copy } = useCopyToClipboard();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { id } = useParams();
  const { data: user, isFetching } = useUser(id);

  function a11yProps(value: string) {
    return {
      id: `full-width-tab-${value}`,
      'aria-controls': `full-width-tabpanel-${value}`,
    };
  }

  const handleChange: TabsOwnProps['onChange'] = (_event, newValue: string) => {
    setTab(newValue);
  };

  // Each tab names the endpoint its panel reads, so a role opens the user page
  // with exactly the tabs it may fetch — the ones it may not are the only thing
  // missing, never the page itself.
  const allTabs = [
    {
      value: USER_TAB.GENERAL_INFO,
      label: t('general-information'),
      content: <GeneralInfo user={user} isLoading={isFetching} />,
      icon: <IdCard />,
      perm: PERM.getUserApiV1AdminUsersUserUuidGet,
    },
    {
      value: USER_TAB.TRADES,
      label: t('trades'),
      content: <Trades id={user?.id} />,
      icon: <Repeat />,
      perm: PERM.searchOtcTradesApiV1AdminOtcTradesGet,
    },
    {
      value: USER_TAB.TRANSACTIONS,
      label: t('transactions.root'),
      content: <Transactions />,
      icon: <ArrowRightLeft />,
      anyOf: TRANSACTIONS_PERMS,
    },
    {
      value: USER_TAB.WALLET,
      label: t('wallet'),
      content: <Wallet id={user?.id} />,
      icon: <WalletIcon />,
      perm: PERM.searchUserAccountsApiV1AdminLedgerUsersUserUuidAccountsGet,
    },
    {
      value: USER_TAB.REFERRALS,
      label: t('referrals'),
      content: <Referral id={user?.id} />,
      icon: <Users />,
      anyOf: REFERRAL_TAB_PERMS,
    },
    {
      value: USER_TAB.BANK_ACCOUNTS,
      label: t('bank-accounts'),
      content: <BankAccounts />,
      icon: <CreditCard />,
      perm: PERM.searchBankAccountsApiV1AdminBankAccountsGet,
    },
    {
      value: USER_TAB.ACTIVITIES,
      label: t('activities'),
      content: <Events />,
      icon: <SquareActivity />,
      perm: PERM.searchUserEventsApiV1AdminUsersUserUuidEventsGet,
    },
  ];

  const { tabs, activeTab } = useGuardedTabs(allTabs, tab);

  // A URL may name a tab this role cannot read, or none at all; `useGuardedTabs`
  // then falls back to the first tab that survived. Write that resolution back
  // so the address bar never claims a tab other than the one on screen, and a
  // link copied from here opens the same thing for whoever receives it.
  useEffect(() => {
    if (activeTab && activeTab !== tab) setTab(activeTab);
  }, [activeTab, tab, setTab]);

  return (
    <>
      <CustomBreadcrumbs
        links={[{ name: t('users'), href: paths.users.root }, { name: user?.fullName || '-' }]}
        sx={{ mb: 3 }}
      />
      <Stack
        direction="column"
        sx={{
          width: '100%',
          rowGap: 3,
        }}
      >
        <Paper sx={{ p: 3 }}>
          <Stack
            direction="row"
            sx={{
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Stack
              direction="column"
              sx={{
                gap: 0.5,
              }}
            >
              <Typography variant="h5">{user?.fullName}</Typography>
              <Typography variant="caption" sx={{ direction: 'rtl', textAlign: 'left' }}>
                {user?.phone}
              </Typography>
            </Stack>
            <Tooltip title={t('copy-uuid')}>
              <Chip
                variant="soft"
                color="info"
                label={t('uuid')}
                clickable
                component="div"
                onClick={() => user?.id && copy(user?.id)}
                icon={<Copy size={15} color={theme.palette.info.main} />}
              />
            </Tooltip>
          </Stack>
        </Paper>
        <Box sx={{ width: '100%' }}>
          <Tabs
            value={activeTab ?? false}
            onChange={handleChange}
            variant={isMobile ? 'scrollable' : 'fullWidth'}
            scrollButtons="auto"
            allowScrollButtonsMobile
            aria-label={t('tabs')}
            sx={{
              direction: 'ltr',
              '.MuiTabs-scrollButtons.Mui-disabled': {
                opacity: 0.3,
              },
              borderBottom: 0.5,
              borderColor: ({ palette }) => palette.action.disabled,
              marginBottom: 3,
            }}
          >
            {tabs.map((item) => (
              <Tab
                key={item.value}
                value={item.value}
                label={item.label}
                sx={{ fontFamily: 'inherit' }}
                icon={item.icon}
                {...a11yProps(item.value)}
              />
            ))}
          </Tabs>
          {!activeTab && <EmptyContent title="no-access-section" />}
          {user && tabs.find(({ value }) => value === activeTab)?.content}
        </Box>
      </Stack>
    </>
  );
};

export default User;
