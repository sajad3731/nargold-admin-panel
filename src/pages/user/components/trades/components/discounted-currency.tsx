import type { StackProps, TypographyProps } from '@mui/material';
import type { FC } from 'react';

import { Stack } from '@mui/material';

import { ShowCurrency } from '@/components/show-currency';

// ----------------------------------------------------------------------

interface DiscountedCurrencyProps {
  /** The figure before the discount. */
  original?: string | null;
  /** The figure after the discount. */
  discounted?: string | null;
  currencyType?: string;
  /** Alignment of the figures — `flex-start` in table cells, `flex-end` in detail rows. */
  align?: 'flex-start' | 'flex-end';
  typographyProps?: TypographyProps;
}

/**
 * E-commerce style price: the original figure struck through, with the
 * discounted one right below it. When there is no discount (both figures read
 * the same) only the figure itself is shown.
 */
export const DiscountedCurrency: FC<DiscountedCurrencyProps> = ({
  original,
  discounted,
  currencyType,
  align = 'flex-start',
  typographyProps,
}) => {
  const stackProps: StackProps = { sx: { justifyContent: align } };

  if (discounted == null || discounted === '' || discounted === original) {
    return (
      <ShowCurrency
        value={original}
        currencyType={currencyType}
        stackProps={stackProps}
        typographyProps={typographyProps}
      />
    );
  }

  return (
    <Stack sx={{ alignItems: align, rowGap: 0.25 }}>
      <ShowCurrency
        value={original}
        currencyType={currencyType}
        stackProps={stackProps}
        typographyProps={{
          variant: 'caption',
          color: 'text.disabled',
          sx: { direction: 'rtl', textDecoration: 'line-through' },
        }}
      />
      <ShowCurrency
        value={discounted}
        currencyType={currencyType}
        stackProps={stackProps}
        typographyProps={typographyProps}
      />
    </Stack>
  );
};
