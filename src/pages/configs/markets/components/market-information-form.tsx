import { type FC } from 'react';

import { Grid, InputAdornment, Paper } from '@mui/material';

import { useTranslate } from '@/locales';

import type { CurrencyType } from '@/api/generated/api';
import { Field } from '@/components/hook-form';

export interface MarketInformationFormProps {
  isEditMode: boolean;
  quoteCurrency: CurrencyType;
}

export const MarketInformationForm: FC<MarketInformationFormProps> = ({
  isEditMode,
  quoteCurrency,
}) => {
  const { t } = useTranslate();

  const currencyName: Partial<Record<CurrencyType, string>> = {
    IRR: t('toman'),
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Grid container columnSpacing={2} rowSpacing={3}>
        {/* ================ STRATEGY ================ */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.Text name="strategy" label={t('strategy')} disabled />
        </Grid>
        {/* ================ SPREAD RATE ================ */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.Text
            type="number"
            name="spreadRate"
            label={t('spread')}
            disabled={!isEditMode}
            slotProps={{
              input: {
                endAdornment: <InputAdornment position="end">%</InputAdornment>,
              },
            }}
          />
        </Grid>
        {/* ================ MIN ORDER VALUE ================ */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.Text
            type="number"
            name="minOrderValue"
            label={t('minimum-order-value-', {
              currency: currencyName[quoteCurrency] ?? quoteCurrency,
            })}
            disabled={!isEditMode}
          />
        </Grid>
        {/* ================ MAX ORDER VALUE ================ */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.Text
            type="number"
            name="maxOrderValue"
            label={t('maximum-order-value-', {
              currency: currencyName[quoteCurrency] ?? quoteCurrency,
            })}
            disabled={!isEditMode}
          />
        </Grid>
        {/* ================ BASE AMOUNT TICK SIZE ================ */}
        <Grid size={{ xs: 12, sm: 4 }}>
          <Field.Text
            type="number"
            name="baseAmountTickSize"
            label={t('tick-size-base')}
            disabled={!isEditMode}
          />
        </Grid>
        {/* ================ QUOTE AMOUNT TICK SIZE ================ */}
        <Grid size={{ xs: 12, sm: 4 }}>
          <Field.Text
            type="number"
            name="quoteAmountTickSize"
            label={t('tick-size-quot')}
            disabled={!isEditMode}
          />
        </Grid>
        {/* ================ PRICE TICK SIZE ================ */}
        <Grid size={{ xs: 12, sm: 4 }}>
          <Field.Text
            type="number"
            name="priceTickSize"
            label={t('tick-size-price')}
            disabled={!isEditMode}
          />
        </Grid>
        {/* ================ MAX ORDER ATTEMPT COUNT ================ */}
        <Grid size={{ xs: 12 }}>
          <Field.Text
            type="number"
            name="maxOrderAttemptCount"
            label={t('number-of-retries')}
            disabled={!isEditMode}
          />
        </Grid>
        {/* ================ DISPLAY POSITION ================ */}
        <Grid size={{ xs: 12 }}>
          <Field.Text
            type="number"
            name="displayPosition"
            label={t('display-position')}
            disabled={!isEditMode}
          />
        </Grid>
        {/* ================ PRICE VALIDITY SECONDS price_validity_seconds ================ */}
        <Grid size={{ xs: 12 }}>
          <Field.Text
            type="number"
            name="price_validity_seconds"
            label={t('price-validity-time-seconds')}
            disabled={!isEditMode}
          />
        </Grid>
        {/* ================ BUY FEE PERCENT ================ */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Field.Text
            type="number"
            name="buy_fee_rate"
            label={t('buying-fee-percent')}
            disabled={!isEditMode}
          />
        </Grid>
        {/* ================ SELLING FEE PERCENT ================ */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Field.Text
            type="number"
            name="sell_fee_rate"
            label={t('selling-fee-percent')}
            disabled={!isEditMode}
          />
        </Grid>
        {/* ================ MINIMUM BUY FEE AMOUNT ================ */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Field.Text
            type="number"
            name="minimum_buy_fee_amount"
            label={t('minimum-buying-fee-amount')}
            disabled={!isEditMode}
          />
        </Grid>
        {/* ================ MINIMUM SELL FEE AMOUNT ================ */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Field.Text
            type="number"
            name="minimum_sell_fee_amount"
            label={t('minimum-selling-fee-amount')}
            disabled={!isEditMode}
          />
        </Grid>
        {/* ================ INSURANCE FEE PERCENT ================ */}
        <Grid size={{ xs: 12 }}>
          <Field.Text
            type="number"
            name="insurance_fee_rate"
            label={t('insurance-fee-percent')}
            disabled={!isEditMode}
          />
        </Grid>
        {/* ================ LIMIT ORDER ================ */}
        <Grid size={{ xs: 12 }}>
          <Field.Switch
            name="is_limit_order_enabled"
            label={t('limit-order-enabled')}
            disabled={!isEditMode}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Field.Text
            type="number"
            name="limit_order_max_lifetime_days"
            label={t('limit-order-max-lifetime-days')}
            disabled={!isEditMode}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Field.Text
            type="number"
            name="limit_trigger_confirm_ticks"
            label={t('limit-trigger-confirm-ticks')}
            disabled={!isEditMode}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Field.Text
            type="number"
            name="limit_price_max_distance_pct"
            label={t('limit-price-max-distance')}
            disabled={!isEditMode}
            slotProps={{
              input: {
                endAdornment: <InputAdornment position="end">%</InputAdornment>,
              },
            }}
          />
        </Grid>
      </Grid>
    </Paper>
  );
};
