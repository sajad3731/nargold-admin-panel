import type { MappedReferralCampaignPayout } from '@/domains/marketing/mappers/search-referral-campaign-payouts.mapper';
import type { FC } from 'react';

import { ChevronLeft } from 'lucide-react';

import { IconButton, Stack, TableCell, TableRow, Typography } from '@mui/material';

import { toJalali } from '@/utils/date';
import { fullNameCreator } from '@/utils/string';

import { transactionsTabHref } from '@/pages/user/components/transactions/constants';
import { useRouter } from '@/routes/hooks';

/**
 * One line of either campaign-users tab. Both legs answer with the same row —
 * who was paid and when — so the two tabs share it; `created_at` reads as the
 * reward's date on the referee side and as the first one on the referrer side,
 * which is what the two headers say.
 */
interface UserListRowProps {
  row: MappedReferralCampaignPayout;
}

export const UserListRow: FC<UserListRowProps> = ({ row }) => {
  const { push } = useRouter();

  // The row is a campaign payout, so it opens the user page on the table that
  // lists the same thing from the user's side, not on the tab's first one.
  const goToUserDetailsPage = () => {
    push(
      transactionsTabHref(row.user_uuid, {
        direction: 'DEPOSIT',
        segment: 'REWARDS',
        reward: 'CAMPAIGN_PAYOUTS',
      })
    );
  };

  return (
    <TableRow
      hover
      sx={{ height: 80, '& td': { borderBottomStyle: 'dashed' }, cursor: 'pointer' }}
      className="ss02"
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
        goToUserDetailsPage();
      }}
    >
      <TableCell>
        <Stack direction="column">
          <Typography variant="subtitle2" noWrap>
            {fullNameCreator(row.first_name, row.last_name)}
          </Typography>
          <Typography variant="body2" noWrap sx={{ color: 'text.secondary' }}>
            {row.phone_number}
          </Typography>
        </Stack>
      </TableCell>
      <TableCell dir="ltr" align="center">
        {toJalali(row.created_at, 'YYYY/MM/DD HH:mm')}
      </TableCell>
      {/* The whole row is the link; the chevron only says so. */}
      <TableCell align="center" sx={{ width: 56 }}>
        <IconButton size="small" tabIndex={-1} aria-hidden>
          <ChevronLeft size={18} />
        </IconButton>
      </TableCell>
    </TableRow>
  );
};
