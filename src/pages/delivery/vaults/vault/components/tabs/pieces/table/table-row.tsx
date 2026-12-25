import type { FC } from 'react';

import { TableCell, TableRow, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { ShowCurrency } from '@/components/show-currency';
import { TChip } from '@/components/translated-chip';
import { PhysicalPieceStatusChipMapper } from '@/constants/chips';
import type { MappedPhysicalPiece } from '@/domains/delivery/mappers/search-physical-pieces.mapper';
import { PurityEquivalent } from '@/pages/delivery/components/purity-equivalent';
import { toJalali } from '@/utils/date';

// ---------------------------------------------------------------------- //

type PiecesTableRowProps = {
  rowNumber: number;
  row: MappedPhysicalPiece;
};

export const PiecesTableRow: FC<PiecesTableRowProps> = ({ rowNumber, row }) => {
  const { t } = useTranslate('common');

  return (
    <TableRow hover>
      {/* ردیف */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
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
      <TableCell align="left">
        <ShowCurrency value={row.nominal_weight_grams} currencyType={t('gram')} />
      </TableCell>
      {/* عیار */}
      <TableCell align="left">
        <Typography variant="body2">{row.karat}</Typography>
      </TableCell>
      {/* معادل عیار (۷۵۰ طلا / ۹۹۹ نقره) */}
      <TableCell align="left">
        <PurityEquivalent grams={row.purity_equivalent_grams} reference={row.purity_reference} />
      </TableCell>
      {/* تاریخ ورود */}
      <TableCell align="left">
        <Typography variant="body2" noWrap>
          {toJalali(row.intake_at)}
        </Typography>
      </TableCell>
      {/* تاریخ خروج */}
      <TableCell align="left">
        <Typography variant="body2" noWrap>
          {toJalali(row.exit_at)}
        </Typography>
      </TableCell>
      {/* وضعیت */}
      <TableCell align="left">
        <TChip {...PhysicalPieceStatusChipMapper[row.status_type]} />
      </TableCell>
    </TableRow>
  );
};
