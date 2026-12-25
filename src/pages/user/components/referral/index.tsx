import type { FC } from 'react';

import { Grid, Paper, Stack, Typography } from '@mui/material';

import { fullNameCreator } from '@/utils/string';

import { useRoles } from '@/auth/context/use-roles';
import { ShowCurrency } from '@/components/show-currency';
import { VerticalItem } from '@/components/vertical-item';
import { useUserReferralSummary } from '@/domains/referral/hooks/useUserReferralSummary';
import { useTranslate } from '@/locales';

import { InviteList } from './components/invite-list';
import { ReferralList } from './components/referral-list';
import {
  REFERRAL_CONFIGS_PERM,
  REFERRAL_INVITEES_PERM,
  REFERRAL_LEVEL_NUMBER,
  REFERRAL_SUMMARY_PERM,
} from './constants';

interface ReferralProps {
  id?: string;
}

/**
 * Three sections, each read from its own endpoint and shown only to a role that
 * may read it: the summary card, the invitees and the invitation codes.
 */
export const Referral: FC<ReferralProps> = ({ id }) => {
  const { t } = useTranslate();
  const { can } = useRoles();

  const canSummary = can(REFERRAL_SUMMARY_PERM);
  const canInvitees = can(REFERRAL_INVITEES_PERM);
  const canCodes = can(REFERRAL_CONFIGS_PERM);

  const { data: summary, isPending } = useUserReferralSummary(id, undefined, {
    query: { enabled: canSummary },
  });

  const bonus = summary
    ? { currency: summary.bonus_currency_type, meta: summary.bonus_currency_meta }
    : undefined;

  const referrer = summary?.referrer;
  const referrerName = referrer && fullNameCreator(referrer.first_name, referrer.last_name);

  const listSize = { xs: 12, md: canInvitees && canCodes ? 6 : 12 };

  return (
    <Grid container spacing={5}>
      {canSummary && (
        <Grid size={{ xs: 12 }}>
          <Paper sx={{ p: 3.7 }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              sx={{
                alignItems: { xs: 'center', sm: 'start' },
                flexWrap: 'wrap',
                gap: 5,
              }}
            >
              <VerticalItem
                title={t('number-of-invitees')}
                text={summary ? `${summary.total_referees} ${t('person')}` : '-'}
                isLoading={isPending}
              />
              <VerticalItem
                title={t('total-reward-received')}
                text={
                  <ShowCurrency
                    value={summary?.total_bonus_received}
                    currencyType={summary?.bonus_currency_type}
                    typographyProps={{ variant: 'subtitle1' }}
                  />
                }
                isLoading={isPending}
              />
              <VerticalItem
                title={t('referral-level')}
                text={
                  summary
                    ? `${t('level')} ${REFERRAL_LEVEL_NUMBER[summary.referral_level_type] ?? summary.referral_level_type}`
                    : '-'
                }
                isLoading={isPending}
              />
              {/* The referrer comes without a uuid, so it is shown but cannot link to its page. */}
              <VerticalItem
                title={t('referrer')}
                text={
                  referrer ? (
                    <Stack sx={{ rowGap: 0.5 }}>
                      {referrerName !== '-' && referrerName}
                      <Typography
                        variant="caption"
                        sx={{ color: 'text.secondary', direction: 'ltr', textAlign: 'left' }}
                      >
                        {referrer.phone_number}
                      </Typography>
                    </Stack>
                  ) : (
                    '-'
                  )
                }
                isLoading={isPending}
              />
            </Stack>
          </Paper>
        </Grid>
      )}
      {canInvitees && (
        <Grid size={listSize}>
          <Typography
            variant="h5"
            sx={{
              mb: 2,
            }}
          >
            {t('invited-people')}
          </Typography>
          <InviteList userId={id} summary={summary} bonus={bonus} />
        </Grid>
      )}
      {canCodes && (
        <Grid size={listSize}>
          <Typography
            variant="h5"
            sx={{
              mb: 2,
            }}
          >
            {t('invitation-codes')}
          </Typography>
          <ReferralList userId={id} bonus={bonus} />
        </Grid>
      )}
    </Grid>
  );
};
