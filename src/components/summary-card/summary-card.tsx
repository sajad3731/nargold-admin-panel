import { type FC } from 'react';

import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { LoadingSection } from '../loading-section';
import type { SummaryCardProps } from './types';

export const SummaryCard: FC<SummaryCardProps> = ({
  label,
  value,
  unit,
  caption,
  icon,
  isLoading,
  slotProps,
}) => (
  <Paper
    {...slotProps?.paper}
    sx={{ width: '100%', height: 88, p: { xs: 1, sm: 2 }, ...slotProps?.paper?.sx }}
  >
    <Stack
      direction="row"
      {...slotProps?.root}
      sx={{
        columnGap: { xs: 1, sm: 2 },
        alignItems: 'center',
        justifyContent: { xs: 'left', md: 'center' },
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        ...slotProps?.root?.sx,
      }}
    >
      {/* full-card blur overlay kept as an escape hatch; value-level skeleton is the default UX */}
      {isLoading && caption ? <LoadingSection show /> : null}

      {icon}

      <Stack
        direction="column"
        {...slotProps?.text}
        sx={{
          rowGap: 0.5,
          minWidth: 0,
          ...slotProps?.text?.sx,
        }}
      >
        <Typography variant="caption" sx={{ color: 'text.secondary' }} noWrap>
          {label}
        </Typography>

        {isLoading ? (
          <Skeleton variant="text" width={72} />
        ) : (
          <Typography variant="subtitle1" component="p" noWrap>
            {value}
            {unit ? (
              <Typography
                component="span"
                variant="body2"
                sx={{ color: 'text.secondary', mx: 0.5 }}
              >
                {unit}
              </Typography>
            ) : null}
          </Typography>
        )}

        {caption ? (
          isLoading ? (
            <Skeleton variant="text" width={96} />
          ) : (
            <Typography variant="caption" sx={{ color: 'text.secondary' }} noWrap>
              {caption}
            </Typography>
          )
        ) : null}
      </Stack>
    </Stack>
  </Paper>
);
