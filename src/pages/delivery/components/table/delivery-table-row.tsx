import type { FC } from 'react';

import { TableCell, TableRow, Typography } from '@mui/material';

import { ShowCurrency } from '@/components/show-currency';
import { TChip } from '@/components/translated-chip';
import { DeliveryStatusChipMapper } from '@/constants/chips';
import type { MappedSearchDeliveryOrder } from '@/domains/delivery/mappers/search-delivery-orders.mapper';
import { useTranslate } from '@/locales';
import { toJalali } from '@/utils/date';

// ---------------------------------------------------------------------- //

type DeliveryTableRowProps = {
  rowNumber: number;
  row: MappedSearchDeliveryOrder;
  onRowClick?: () => void;
  isPendingRequestsPage?: boolean;
};

export const DeliveryTableRow: FC<DeliveryTableRowProps> = ({
  rowNumber,
  row,
  onRowClick,
  isPendingRequestsPage = false,
}) => {
  const { t } = useTranslate('common');

  // Callers withhold `onRowClick` when the admin can't read the order detail,
  // so the row must not look clickable either.
  return (
    <TableRow
      hover
      onClick={() => {
        // Drop focus from the focusable SimpleBar scroll wrapper before the dialog
        // opens, so MUI doesn't apply aria-hidden to an element that still holds focus.
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
        onRowClick?.();
      }}
      sx={{ cursor: onRowClick ? 'pointer' : 'default' }}
    >
      {/* ردیف */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>
      {/* شماره درخواست */}
      <TableCell align="left">
        <Typography variant="body2">{row.request_number}</Typography>
      </TableCell>
      {/* نام مشتری */}
      <TableCell align="left">
        <Typography variant="body2">{row.user_full_name}</Typography>
      </TableCell>
      {/* خزانه یا انبار */}
      <TableCell align="left">
        <Typography variant="body2">{row.fulfillment_vault?.name}</Typography>
      </TableCell>
      {/* جنس */}
      <TableCell align="left">
        <Typography variant="body2">{t(`metal-types.${row.metal_type}`)}</Typography>
      </TableCell>
      {/* تعداد قطعات */}
      <TableCell align="left">
        <Typography variant="body2">{row.total_pieces_number}</Typography>
      </TableCell>
      {/* مجموع وزن */}
      <TableCell align="left">
        <ShowCurrency
          value={row.total_product_grams}
          currencyType={t('gram')}
          stackProps={{
            sx: {
              justifyContent: 'start',
            },
          }}
        />
      </TableCell>
      {/* نوع تحویل */}
      {isPendingRequestsPage && (
        <TableCell align="left">
          <Typography variant="body2">
            {t(`delivery-method-types.${row.delivery_method_type}`)}
          </Typography>
        </TableCell>
      )}
      {/* تاریخ درخواست */}
      <TableCell align="left">
        <Typography variant="body2">{toJalali(row.created_at)}</Typography>
      </TableCell>
      {/* روز تحویل */}
      <TableCell align="left">
        <Typography variant="body2">{toJalali(row.delivered_at)}</Typography>
      </TableCell>
      {/* وضعیت */}
      <TableCell align="center">
        <TChip {...DeliveryStatusChipMapper[row.status_type]} />
      </TableCell>
    </TableRow>
  );
};
