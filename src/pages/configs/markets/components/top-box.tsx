import type { DetailsConfigFormValues } from '@/pages/configs/markets/schema';

import { type FC } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';

import { Box, Stack, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { Iconify } from '@/components/iconify';
import { RHFEnumSwitchWrapper } from '@/components/rhf-enum-switch-wrapper';
import { toast } from '@/components/snackbar';
import type { TopBoxProps } from '@/components/top-box';
import { TopBox } from '@/components/top-box';

export interface MarketConfigsTopBoxProps extends Omit<TopBoxProps, 'rightSection'> {
  logoUrl?: string;
  title?: string;
}

export const MarketConfigsTopBox: FC<MarketConfigsTopBoxProps> = ({ logoUrl, title, ...rest }) => {
  const { t } = useTranslate();
  const { t: m_t } = useTranslate('messages');

  const { control } = useFormContext<DetailsConfigFormValues>();

  const provisions = useWatch({ control, name: 'provisions' });

  const hasActiveProvision = Boolean(provisions?.some((item) => item?.status === 'ACTIVE'));

  const imageRender = (imageSrc?: string) =>
    imageSrc ? (
      <Box sx={{ width: 24, height: 24, borderRadius: '50%', overflow: 'hidden' }}>
        <img
          src={imageSrc}
          alt=""
          style={{
            width: 24,
            height: 24,
            borderRadius: '50%',
          }}
        />
      </Box>
    ) : (
      <Iconify icon="custom:code-sandbox" fill="transparent" />
    );

  return (
    <TopBox
      rightSection={
        <Stack
          direction="row"
          sx={{
            gap: 1,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {imageRender(logoUrl)}
          <Typography
            variant="body1"
            sx={{
              fontWeight: 'Bold',
            }}
          >
            {title}
          </Typography>
          <RHFEnumSwitchWrapper
            name="status"
            activeEnum="ACTIVE"
            inactiveEnum="INACTIVATED_BY_ADMIN"
            activeLabel={t('active')}
            inactiveLabel={t('not-active')}
            onBeforeChange={(nextValue) => {
              if (nextValue === 'ACTIVE' && !hasActiveProvision) {
                toast.error(m_t('configs.market.activation-requires-active-provision'));
                return false;
              }
              return undefined;
            }}
            readOnly={!rest.mode}
            hideBorder
          />
        </Stack>
      }
      {...rest}
    />
  );
};
