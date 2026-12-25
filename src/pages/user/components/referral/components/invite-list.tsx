import type { GetUserReferralSummaryOutputDTOV1 } from '@/api/generated/api';
import type { ReferralBonusCurrency } from '@/domains/referral/mappers/referral-bonus';
import type { FC } from 'react';
import type { InviteesFilterValue } from '../constants';

import { useState } from 'react';

import { CircleUser } from 'lucide-react';

import { CircularProgress, Divider, Grid, Paper, Stack, Typography } from '@mui/material';
import { blue } from '@mui/material/colors';

import { toJalali } from '@/utils/date';

import { useUserReferrals } from '@/domains/referral/hooks/useSearchUserReferrals';
import { useTranslate } from '@/locales';

import { EmptyContent } from '@/components/empty-content';
import { ShowCurrency } from '@/components/show-currency';
import { TablePaginationCustom, useTable } from '@/components/table';
import { UsernameLink } from '@/components/username-link';

import { INVITEES_FILTER, INVITEES_FILTER_IS_AUTHED } from '../constants';
import { InviteesFilter } from './invitees-filter';

interface InviteItemProps {
  userId?: string;
  summary?: GetUserReferralSummaryOutputDTOV1;
  bonus?: ReferralBonusCurrency;
}

export const InviteList: FC<InviteItemProps> = ({ userId, summary, bonus }) => {
  const { t } = useTranslate();

  const table = useTable();

  const [filter, setFilter] = useState<InviteesFilterValue>(INVITEES_FILTER.ALL);

  const handleFilterChange = (next: InviteesFilterValue) => {
    setFilter(next);
    table.onResetPage();
  };

  const { data, isFetching } = useUserReferrals(
    userId,
    {
      page: table.page,
      rowsPerPage: table.rowsPerPage,
      is_authed: INVITEES_FILTER_IS_AUTHED[filter],
    },
    bonus
  );

  return (
    <>
      <InviteesFilter value={filter} onChange={handleFilterChange} summary={summary} />
      <Paper sx={{ p: 2, pb: 1 }}>
        <Stack divider={<Divider />} sx={{ height: { md: 497 }, overflow: 'auto' }}>
          {isFetching && (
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
          {!isFetching && !data?.items.length && <EmptyContent />}
          {!isFetching &&
            data?.items.map((item) => (
              <Grid
                container
                key={item.user_referral_uuid}
                spacing={2}
                sx={{
                  alignItems: 'center',
                  p: 2.63,
                }}
              >
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Stack
                    direction="row"
                    spacing={1}
                    sx={{
                      alignItems: 'center',
                      flex: 1,
                      minWidth: 0,
                    }}
                  >
                    <CircleUser color="#020617" strokeWidth={1} style={{ flexShrink: 0 }} />
                    <Stack
                      direction="column"
                      sx={{
                        rowGap: 0.5,
                        minWidth: 0,
                      }}
                    >
                      <UsernameLink
                        id={item.referee_uuid}
                        username={item.referee_phone_number}
                        typographyProps={{
                          variant: 'body1',
                          sx: { fontWeight: 600, color: blue[500] },
                        }}
                      />
                      <Typography
                        variant="caption"
                        sx={{
                          color: 'text.secondary',
                        }}
                      >
                        {toJalali(item.referred_at)}
                      </Typography>
                    </Stack>
                  </Stack>
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Stack
                    spacing={0.5}
                    sx={{
                      alignItems: 'flex-end',
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{
                        color: 'text.secondary',
                      }}
                    >
                      {t('invitation-code')}
                    </Typography>
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 600,
                      }}
                    >
                      {item.refer_code}
                    </Typography>
                  </Stack>
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Stack
                    spacing={0.5}
                    sx={{
                      alignItems: 'flex-end',
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{
                        color: 'text.secondary',
                      }}
                    >
                      {t('received-amount')}
                    </Typography>
                    {/* The row names no currency; without the summary's the unit is unknown. */}
                    <ShowCurrency
                      value={bonus ? item.bonus_received : null}
                      currencyType={bonus?.currency}
                      typographyProps={{ variant: 'h6' }}
                    />
                  </Stack>
                </Grid>
              </Grid>
            ))}
        </Stack>
        <TablePaginationCustom
          count={data?.total || 0}
          page={table.page}
          rowsPerPage={table.rowsPerPage}
          onPageChange={table.onChangePage}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      </Paper>
    </>
  );
};
