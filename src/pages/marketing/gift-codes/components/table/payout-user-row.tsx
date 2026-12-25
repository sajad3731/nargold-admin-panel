import type { MappedCampaignPayout } from '@/domains/marketing/mappers/search-campaign-payouts.mapper';
import type { FC } from 'react';

import { Stack, TableCell, TableRow, Typography } from '@mui/material';

import { toJalali } from '@/utils/date';
import { fullNameCreator } from '@/utils/string';

import { transactionsTabHref } from '@/pages/user/components/transactions/constants';
import { useRouter } from '@/routes/hooks';

interface PayoutUserRowProps {
  row: MappedCampaignPayout;
  /** Only a unique campaign gives every beneficiary a code of their own. */
  showCode: boolean;
}

export const PayoutUserRow: FC<PayoutUserRowProps> = ({ row, showCode }) => {
  const { push } = useRouter();

  const goToUserDetailsPage = () => {
    push(
      transactionsTabHref(row.user_uuid, {
        direction: 'DEPOSIT',
        segment: 'REWARDS',
        reward: 'GIFT_CODES',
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
      <TableCell>{toJalali(row.created_at, 'YYYY/MM/DD HH:mm')}</TableCell>
      {showCode && (
        <TableCell dir="ltr">
          <Stack direction="column">
            <Typography variant="body2">{row.gift_code || '-'}</Typography>
            {row.equivalent_code && (
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {row.equivalent_code}
              </Typography>
            )}
          </Stack>
        </TableCell>
      )}
    </TableRow>
  );
};
