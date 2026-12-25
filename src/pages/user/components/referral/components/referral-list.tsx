import type { ReferralBonusCurrency } from '@/domains/referral/mappers/referral-bonus';
import type { FC } from 'react';

import { Users } from 'lucide-react';

import { Chip, CircularProgress, Divider, Paper, Stack, useTheme } from '@mui/material';

import { EmptyContent } from '@/components/empty-content';
import { ShowCurrency } from '@/components/show-currency';
import { VerticalItem } from '@/components/vertical-item';
import { useSearchUserReferralConfigs } from '@/domains/referral/hooks/useSearchUserReferralConfigs';
import { useTranslate } from '@/locales';

interface ReferralItemProps {
  userId?: string;
  bonus?: ReferralBonusCurrency;
}

export const ReferralList: FC<ReferralItemProps> = ({ userId, bonus }) => {
  const { t } = useTranslate();

  const theme = useTheme();

  const { data, isPending } = useSearchUserReferralConfigs(
    userId,
    {
      page: 1,
      page_size: 100,
    },
    bonus,
    {
      query: { enabled: Boolean(userId) },
    }
  );

  return (
    <Paper sx={{ p: 2 }}>
      <Stack
        divider={<Divider flexItem />}
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
          height: { md: 608 },
          overflow: 'auto',
        }}
      >
        {isPending && (
          <Stack
            sx={{
              width: '100%',
              height: '100%',
              alignItems: 'center',
              justifyContent: 'center',
              backdropFilter: 'blue(2px)',
            }}
          >
            <CircularProgress size={32} />
          </Stack>
        )}
        {!isPending && !data?.items.length && <EmptyContent />}
        {data?.items.map((item) => (
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            key={item.refer_bonus_config_uuid}
            spacing={2}
            sx={{
              width: '100%',
              alignItems: 'center',
              justifyContent: 'space-between',
              px: 2,
              py: 2.25,
            }}
          >
            <Stack
              direction="column"
              sx={{
                alignItems: { xs: 'center', sm: 'start' },
                gap: 2,
              }}
            >
              <VerticalItem
                title={t('invitation-code')}
                text={item.title ? `${item.title} - ${item.refer_code}` : item.refer_code}
                badge={
                  item.is_default && <Chip variant="soft" color="success" label={t('default')} />
                }
              />
              <VerticalItem
                title={t('total-received-amount')}
                text={
                  // The row names no currency; without the summary's the unit is unknown.
                  <ShowCurrency
                    value={bonus ? item.bonus_received : null}
                    currencyType={bonus?.currency}
                    typographyProps={{ variant: 'body1' }}
                  />
                }
              />
            </Stack>
            <Stack
              direction="column"
              sx={{
                alignItems: { xs: 'center', sm: 'start' },
                gap: 3,
              }}
            >
              <Stack
                direction="row"
                sx={{
                  columnGap: 0.8,
                }}
              >
                <Users strokeWidth={1} color={theme.palette.action.disabled} />
                {t('people-invited-', { count: item.referral_count })}
              </Stack>
              <Stack
                direction="row"
                sx={{
                  gap: 3,
                }}
              >
                <VerticalItem title={t('user-share')} text={`${item.referer_bonus_percent}%`} />
                <VerticalItem title={t('friend-share')} text={`${item.referee_bonus_percent}%`} />
              </Stack>
            </Stack>
          </Stack>
        ))}
      </Stack>
    </Paper>
  );
};
