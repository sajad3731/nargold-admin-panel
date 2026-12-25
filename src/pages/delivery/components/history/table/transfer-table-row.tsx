import type { FC } from 'react';

import { TableCell, TableRow, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { ShowCurrency } from '@/components/show-currency';
import { TChip } from '@/components/translated-chip';
import { VaultTransferStatusChipMapper } from '@/constants/chips';
import type { MappedSearchVaultTransfer } from '@/domains/delivery/mappers/search-vault-transfers.mapper';
import { toJalali } from '@/utils/date';
import { fThousandSeparator } from '@/utils/number';

// ---------------------------------------------------------------------- //

type TransferTableRowProps = {
  rowNumber: number;
  row: MappedSearchVaultTransfer;
  onClick?: () => void;
};

export const TransferTableRow: FC<TransferTableRowProps> = ({ rowNumber, row, onClick }) => {
  const { t } = useTranslate('common');

  return (
    <TableRow hover onClick={onClick} sx={{ cursor: onClick ? 'pointer' : 'default' }}>
      {/* ردیف */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>
      {/* انتقال دهنده */}
      <TableCell align="left">
        <Typography variant="body2" noWrap>
          {row.transferor_name || '-'}
        </Typography>
      </TableCell>
      {/* خزانه مبدا / خزانه مقصد — both travel on the row itself, names included. */}
      <TableCell align="left">
        <Typography variant="body2" noWrap>
          {row.source_vault.name}
        </Typography>
      </TableCell>
      <TableCell align="left">
        <Typography variant="body2" noWrap>
          {row.destination_vault.name}
        </Typography>
      </TableCell>
      {/* تعداد قطعات */}
      <TableCell align="left">
        <Typography variant="body2">{fThousandSeparator(row.total_pieces)}</Typography>
      </TableCell>
      {/* جمع وزن خالص */}
      <TableCell align="left">
        <ShowCurrency value={row.total_net_weight_grams} currencyType={t('gram')} />
      </TableCell>
      {/* تاریخ */}
      <TableCell align="left">
        <Typography variant="body2" noWrap>
          {toJalali(row.created_at, 'YYYY/MM/DD - HH:mm')}
        </Typography>
      </TableCell>
      {/* وضعیت */}
      <TableCell align="left">
        <TChip variant="soft" size="small" {...VaultTransferStatusChipMapper[row.status_type]} />
      </TableCell>
    </TableRow>
  );
};
