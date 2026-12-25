import type { FC } from 'react';

import { TableCell, TableRow } from '@mui/material';

import { ShowCurrency } from '@/components/show-currency';
import { TChip } from '@/components/translated-chip';
import { DeliveryOrderItemStatusChipMapper } from '@/constants/chips';
import { useTranslate } from '@/locales';

import { fThousandSeparator } from '@/utils/number';
import type { MappedDeliveryOrderPiece } from '@/domains/delivery/mappers/delivery-order-detail.mapper';
import { SerialField } from './serial-field';

interface PieceRowProps {
  index: number;
  piece: MappedDeliveryOrderPiece;
  disabled: boolean;
  /** Order uuid — scopes the serial suggestions to this request. */
  orderId?: string;
  /** Every row's serial, so a piece can't be assigned to two rows at once. */
  allSerials: string[];
}

export const PieceRow: FC<PieceRowProps> = ({ index, piece, disabled, orderId, allSerials }) => {
  const { t } = useTranslate('common');

  return (
    <TableRow className="ss02">
      {/* ردیف */}
      <TableCell sx={{ color: 'text.secondary' }}>{index + 1}</TableCell>

      {/* نوع */}
      <TableCell sx={{ whiteSpace: 'nowrap' }}>{piece.product_title}</TableCell>

      {/* جنس */}
      <TableCell sx={{ whiteSpace: 'nowrap' }}>{t(`metal-types.${piece.metal_type}`)}</TableCell>

      {/* وزن */}
      <TableCell sx={{ whiteSpace: 'nowrap' }}>
        <ShowCurrency
          value={piece.nominal_weight_grams}
          currencyType={t('gram')}
          stackProps={{ sx: { justifyContent: 'flex-start' } }}
        />
      </TableCell>

      {/* عیار */}
      <TableCell sx={{ whiteSpace: 'nowrap' }}>{piece.karat}</TableCell>

      {/* معادل عیار — backend-computed; the column header carries which عیار. */}
      <TableCell>{fThousandSeparator(piece.settlement_grams_per_unit)}</TableCell>

      {/* وضعیت تخصیص — a property of the owning line, shown on each of its pieces. */}
      <TableCell sx={{ whiteSpace: 'nowrap' }}>
        <TChip size="small" {...DeliveryOrderItemStatusChipMapper[piece.item_status_type]} />
      </TableCell>

      {/* سریال */}
      <TableCell sx={{ minWidth: 220 }}>
        <SerialField
          name={`pieces.${index}`}
          index={index}
          orderId={orderId}
          itemId={piece.delivery_order_item_uuid}
          assignedSerial={piece.serial_number}
          allSerials={allSerials}
          disabled={disabled}
        />
      </TableCell>
    </TableRow>
  );
};
