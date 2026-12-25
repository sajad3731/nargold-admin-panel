import { type FC } from 'react';

import { Stack, Typography } from '@mui/material';

import { useTranslate } from '@/locales';
import { paths } from '@/routes/paths';

import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';

import { HistoryContainer } from '../components/history';

// ─────────────────────────────────────────────────────────────────────────────
// Standalone history page — the same section the vault modal shows, minus the
// vault scope, so both tabs read across every vault newest-first.
// ─────────────────────────────────────────────────────────────────────────────

const DeliveryHistory: FC = () => {
  const { t } = useTranslate('common');

  return (
    <Stack direction="column" sx={{ width: '100%', rowGap: 3, my: 3 }}>
      <CustomBreadcrumbs
        links={[
          { name: t('in-person-delivery'), href: paths.delivery.root },
          { name: t('history') },
        ]}
      />

      <Typography variant="h4">{t('history')}</Typography>

      <HistoryContainer />
    </Stack>
  );
};

export default DeliveryHistory;
