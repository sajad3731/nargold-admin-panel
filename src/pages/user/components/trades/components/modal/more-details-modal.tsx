import type { FC } from 'react';

import { useState } from 'react';

import {
  Alert,
  Box,
  Button,
  DialogContent,
  DialogTitle,
  Divider,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';

import { useOtcTradeDetail } from '@/domains/otc/hooks/useOtcTradeDetail';
import { useTranslate } from '@/locales';

import { Dialog } from '@/components/dialog';

import { PERM } from '@/auth/permissions.generated';
import { useRoles } from '@/auth/context/use-roles';

import { AttemptsSection } from '@/pages/user/components/trades/components/detail/attempts-section';
import { ChildLeg } from '@/pages/user/components/trades/components/detail/child-leg';
import { CompleteTradeForm } from '@/pages/user/components/trades/components/detail/complete-trade-form';
import { marketLabel } from '@/pages/user/components/trades/components/detail/detail-shared';
import { SettlementSection } from '@/pages/user/components/trades/components/detail/settlement-section';
import { SummarySection } from '@/pages/user/components/trades/components/detail/summary-section';

// ----------------------------------------------------------------------

interface MoreDetailsModalProps {
  open: boolean;
  otcTradeUuid: string | null;
  onClose: () => void;
  /** Re-open the modal with another trade (used for parent-trade navigation). */
  onOpenTrade?: (uuid: string) => void;
}

const getErrorMessage = (error: unknown): string => {
  if (
    error &&
    typeof error === 'object' &&
    'message' in error &&
    typeof (error as { message: unknown }).message === 'string'
  ) {
    return (error as { message: string }).message;
  }
  return '';
};

export const MoreDetailsModal: FC<MoreDetailsModalProps> = ({
  open,
  otcTradeUuid,
  onClose,
  onOpenTrade,
}) => {
  const { t } = useTranslate('common');
  const { can } = useRoles();
  // The only write behind this modal is completing the trade, so that is what
  // gates the action — not any mutating role in the OTC domain.
  const canCompleteTrade = can(PERM.completeOtcTradeApiV1AdminOtcTradesOtcTradeUuidCompletePost);

  const [completeFormOpen, setCompleteFormOpen] = useState(false);

  const { data, isLoading, isError, error } = useOtcTradeDetail(otcTradeUuid, {
    query: { enabled: !!otcTradeUuid },
  });

  const title = data
    ? marketLabel(
        data.base_currency,
        data.quote_currency,
        data.base_currency_meta,
        data.quote_currency_meta
      )
    : t('details');

  const showCompleteAction = data?.status_type === 'AWAITING_FULFILLMENT' && canCompleteTrade;

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle sx={{ m: 0, pr: 6 }}>{title}</DialogTitle>
      <DialogContent dividers>
        {isLoading ? (
          <Stack
            sx={{
              rowGap: 1,
            }}
          >
            {Array.from({ length: 8 }).map((_, idx) => (
              <Skeleton key={idx} variant="rounded" height={28} />
            ))}
          </Stack>
        ) : isError ? (
          <Alert severity="error">{getErrorMessage(error) || t('otc-load-error')}</Alert>
        ) : data ? (
          <Stack
            direction="column"
            divider={<Divider />}
            sx={{
              rowGap: 2.5,
              py: 1,
            }}
          >
            {/* Section A */}
            <SummarySection trade={data} onOpenTrade={onOpenTrade} />

            {/* Section B */}
            <SettlementSection trade={data} />

            {/* Section C */}
            <AttemptsSection
              attempts={data.attempts}
              quoteCurrency={data.quote_currency}
              baseCurrency={data.base_currency}
            />

            {/* Section D */}
            {data.displayed_children.length > 0 ? (
              <Stack
                direction="column"
                sx={{
                  rowGap: 1,
                }}
              >
                <Typography variant="subtitle2">{t('otc-children-legs')}</Typography>
                <Stack
                  direction={{ xs: 'column', md: 'row' }}
                  sx={{
                    gap: 1.5,
                    alignItems: 'flex-start',
                  }}
                >
                  {data.displayed_children.map((child) => (
                    <ChildLeg key={child.otc_trade_uuid} child={child} />
                  ))}
                </Stack>
              </Stack>
            ) : null}

            {/* Manual completion (write-role, AWAITING_FULFILLMENT only) */}
            {showCompleteAction ? (
              <Box>
                {completeFormOpen ? (
                  <CompleteTradeForm
                    trade={data}
                    // The completion hook refetches this trade and the trade lists.
                    onCompleted={() => setCompleteFormOpen(false)}
                  />
                ) : (
                  <Button
                    variant="contained"
                    color="warning"
                    onClick={() => setCompleteFormOpen(true)}
                  >
                    {t('otc-complete-title')}
                  </Button>
                )}
              </Box>
            ) : null}
          </Stack>
        ) : null}
      </DialogContent>
    </Dialog>
  );
};
