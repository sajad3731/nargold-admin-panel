import type { FC } from 'react';

import { Stack, Typography, type TypographyProps } from '@mui/material';

import { useTranslate } from '@/locales';
import { fThousandSeparator } from '@/utils/number';

// ---------------------------------------------------------------------- //

interface PurityEquivalentProps {
  /** Already display-ready, from the mapper — nothing is computed here. */
  grams: string;
  /** عیار the figure is expressed at: 750 for gold, 999 for silver. */
  reference: number;
  typographyProps?: TypographyProps;
}

/**
 * A «معادل عیار» table cell. The reference travels with the value because these
 * tables mix metals row by row — a gold row is a ۷۵۰-equivalent and a silver row
 * a ۹۹۹-equivalent, so a single column header cannot say which is which.
 */
export const PurityEquivalent: FC<PurityEquivalentProps> = ({
  grams,
  reference,
  typographyProps,
}) => {
  const { t } = useTranslate('common');

  if (!grams) return <Typography variant="body2">-</Typography>;

  return (
    <Stack direction="row" sx={{ gap: 0.5, alignItems: 'baseline', flexWrap: 'nowrap' }}>
      <Typography variant="body2" {...typographyProps} noWrap>
        {fThousandSeparator(grams)}
      </Typography>
      <Typography variant="caption" sx={{ color: 'text.secondary' }} noWrap>
        {`${t('caliber')} ${reference}`}
      </Typography>
    </Stack>
  );
};
