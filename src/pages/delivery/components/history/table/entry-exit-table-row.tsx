import type { PhysicalPieceStatusType } from '@/api/generated/api';
import type { FC } from 'react';

import { TableCell, TableRow, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { ShowCurrency } from '@/components/show-currency';
import { TChip } from '@/components/translated-chip';
import { PhysicalPieceStatusChipMapper, PieceMovementTypeChipMapper } from '@/constants/chips';
import type { MappedSearchVaultOperation } from '@/domains/delivery/mappers/search-vault-operations.mapper';
import { toJalali } from '@/utils/date';

// ---------------------------------------------------------------------- //
// One entry/exit row: which piece moved, what it is, which way it went, between
// which vaults, and by whom. Rows are not clickable (there is no operation
// detail view).
//
// The weight is already display-ready — the mapper cuts it to the metal's own
// precision, so nothing is computed here.

type EntryExitTableRowProps = {
  rowNumber: number;
  row: MappedSearchVaultOperation;
};

/** `to_status` is typed as a plain string on the DTO, so the chip lookup is
 *  guarded rather than indexed blindly. */
const statusChip = (status: string) =>
  PhysicalPieceStatusChipMapper[status as PhysicalPieceStatusType];

export const EntryExitTableRow: FC<EntryExitTableRowProps> = ({ rowNumber, row }) => {
  const { t } = useTranslate('common');

  const chip = statusChip(row.to_status);

  return (
    <TableRow hover>
      {/* ردیف */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>
      {/* نوع عملیات */}
      <TableCell align="left">
        <TChip variant="soft" size="small" {...PieceMovementTypeChipMapper[row.movement_type]} />
      </TableCell>
      {/* سریال */}
      <TableCell align="left">
        <Typography variant="body2" dir="ltr" noWrap>
          {row.serial_number}
        </Typography>
      </TableCell>
      {/* نوع */}
      <TableCell align="left">
        <Typography variant="body2" noWrap>
          {t(`product-form-types.${row.form_type}`)}
        </Typography>
      </TableCell>
      {/* جنس */}
      <TableCell align="left">
        <Typography variant="body2" noWrap>
          {t(`metal-types.${row.metal_type}`)}
        </Typography>
      </TableCell>
      {/* وزن */}
      <TableCell align="left" sx={{ whiteSpace: 'nowrap' }}>
        <ShowCurrency
          value={row.nominal_weight_grams}
          currencyType={t('gram')}
          stackProps={{ sx: { justifyContent: 'flex-start' } }}
        />
      </TableCell>
      {/* از خزانه */}
      <TableCell align="left">
        <Typography variant="body2" noWrap>
          {row.from_vault?.name ?? '-'}
        </Typography>
      </TableCell>
      {/* به خزانه */}
      <TableCell align="left">
        <Typography variant="body2" noWrap>
          {row.to_vault?.name ?? '-'}
        </Typography>
      </TableCell>
      {/* وضعیت قطعه */}
      <TableCell align="left">
        {chip ? (
          <TChip variant="soft" size="small" {...chip} />
        ) : (
          <Typography variant="body2">{row.to_status}</Typography>
        )}
      </TableCell>
      {/* تاریخ */}
      <TableCell align="left">
        <Typography variant="body2" noWrap>
          {toJalali(row.created_at, 'YYYY/MM/DD - HH:mm')}
        </Typography>
      </TableCell>
      {/* توسط */}
      <TableCell align="left">
        <Typography variant="body2" noWrap>
          {row.created_by_admin || t('system')}
        </Typography>
      </TableCell>
    </TableRow>
  );
};
