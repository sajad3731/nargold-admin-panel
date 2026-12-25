import type { PaperProps } from '@mui/material/Paper';
import type { StackProps } from '@mui/material/Stack';
import type { ReactNode } from 'react';

export interface SummaryCardProps {
  /** Top muted label, e.g. «موجودی کل طلا ۱۸ عیار» */
  label: ReactNode;
  /** Primary figure, rendered bold — e.g. «۱٬۲۴۰» */
  value: ReactNode;
  /** Optional unit shown muted next to the value — e.g. «گرم» or t('request') */
  unit?: ReactNode;
  /** Optional secondary muted line under the value — e.g. «۱٬۲۴۰ گرم رزرو شده» */
  caption?: ReactNode;
  /** Leading icon; sits opposite the text in RTL (left) */
  icon?: ReactNode;
  /** Skeleton the value/caption while data loads */
  isLoading?: boolean;
  slotProps?: {
    paper?: PaperProps;
    root?: StackProps;
    text?: StackProps;
  };
}
