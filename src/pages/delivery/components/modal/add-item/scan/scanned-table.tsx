import type { PieceIntakeRowDTOV1 } from '@/api/generated/api';
import type { FC } from 'react';

import { Trash2 } from 'lucide-react';

import { Box, IconButton, Table, TableBody, TableCell, TableRow, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { Scrollbar } from '@/components/scrollbar';
import { ShowCurrency } from '@/components/show-currency';
import { TableHeadCustom } from '@/components/table';

// ─────────────────────────────────────────────────────────────────────────────
// Review list for a scanned box. Rendered only once something has been scanned
// — before that the dialog is just the camera.
// ─────────────────────────────────────────────────────────────────────────────

interface ScannedTableProps {
  rows: PieceIntakeRowDTOV1[];
  onRemove: (serialNumber: string) => void;
}

export const ScannedTable: FC<ScannedTableProps> = ({ rows, onRemove }) => {
  const { t } = useTranslate('common');

  const TABLE_HEAD = [
    { label: t('serial') },
    { label: t('genre') },
    { label: t('kind') },
    { label: t('caliber') },
    { label: t('weight') },
    { label: t('actions') },
  ];

  return (
    <Box sx={{ width: 1, borderRadius: 2, overflow: 'hidden' }}>
      <Scrollbar sx={{ maxHeight: 320 }}>
        <Table stickyHeader size="small">
          <TableHeadCustom headCells={TABLE_HEAD} />
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.serial_number} hover>
                <TableCell>
                  <Typography variant="subtitle2" dir="ltr" noWrap>
                    {row.serial_number}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="subtitle2" noWrap>
                    {t(`metal-types.${row.metal_type}`)}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="subtitle2" noWrap>
                    {t(`product-form-types.${row.form_type}`)}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="subtitle2" dir="ltr" noWrap>
                    {row.karat}
                  </Typography>
                </TableCell>
                <TableCell sx={{ whiteSpace: 'nowrap' }}>
                  <ShowCurrency
                    value={Number(row.nominal_weight_grams)}
                    currencyType={t('gram')}
                    typographyProps={{ variant: 'subtitle2' }}
                  />
                </TableCell>
                <TableCell>
                  <IconButton
                    size="small"
                    aria-label={t('delete')}
                    onClick={() => onRemove(row.serial_number)}
                  >
                    <Trash2 size={18} />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Scrollbar>
    </Box>
  );
};
