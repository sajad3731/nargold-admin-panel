import type { MappedUpdateMarketConfigsInput } from '@/domains/configs/markets/mappers/update-market-configs.mapper';

import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { type FC, useEffect, useState } from 'react';
import { type FieldErrors, useForm } from 'react-hook-form';

import { Box, Grid } from '@mui/material';

import { useParams, useRouter } from '@/routes/hooks';
import { paths } from '@/routes/paths';

import { cleanEmptyParams } from '@/utils/params';

import { useMarketConfigs } from '@/domains/configs/markets/hooks/useMarketConfigs';
import { useUpdateMarketConfigs } from '@/domains/configs/markets/hooks/useUpdateMarketConfigs';
import { useCreateProvision } from '@/domains/provisions/hooks/useCreateProvision';
import { useUpdateProvision } from '@/domains/provisions/hooks/useUpdateProvision';
import { useTranslate } from '@/locales';

import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';
import { Form } from '@/components/hook-form';
import { LoadingSection } from '@/components/loading-section';
import { toast } from '@/components/snackbar';

import type { CurrencyType } from '@/api/generated/api';
import { MarketInformationForm } from '@/pages/configs/markets/components/market-information-form';
import { MarketProvidersForm } from '@/pages/configs/markets/components/market-providers-form';
import { MarketConfigsTopBox } from '@/pages/configs/markets/components/top-box';
import { useMarketFeeConfig } from '@/pages/configs/markets/components/use-market-fee-config';
import { saveProvisions } from '@/pages/configs/markets/save-provisions';
import {
  detailsConfigDefaultValues,
  type DetailsConfigFormValues,
  getDetailsFormSchema,
} from '@/pages/configs/markets/schema';

const EditMarket: FC = () => {
  // ===================== STATES ===================== //
  const [editMode, setEditMode] = useState(false);

  // ===================== HOOKs ===================== //
  const { t } = useTranslate();
  const { t: m_t } = useTranslate('messages');
  const { id } = useParams();
  const { push } = useRouter();
  const queryClient = useQueryClient();

  // ===================== API CALLs ===================== //
  const { data: marketConfigs, isFetching } = useMarketConfigs(id);
  const { mutateAsync: updateMarket, isPending: updateMarketLoading } = useUpdateMarketConfigs();
  const { mutateAsync: createProvision, isPending: createProvisionLoading } = useCreateProvision();
  const { mutateAsync: updateProvision, isPending: updateProvisionLoading } = useUpdateProvision();
  const { feeConfig, saveFeeConfig, isSavingFeeConfig } = useMarketFeeConfig(
    marketConfigs?.baseCurrency,
    marketConfigs?.quoteCurrency
  );

  const mutationLoading =
    updateMarketLoading || createProvisionLoading || updateProvisionLoading || isSavingFeeConfig;

  // ===================== FORM ===================== //
  const methods = useForm<DetailsConfigFormValues>({
    resolver: zodResolver(getDetailsFormSchema(t) as any),
    defaultValues: detailsConfigDefaultValues,
  });

  const onSubmit = async ({
    provisions,
    buy_fee_rate,
    sell_fee_rate,
    minimum_buy_fee_amount,
    minimum_sell_fee_amount,
    ...rest
  }: DetailsConfigFormValues) => {
    // Guard against saving an inconsistent state (e.g. a market loaded as ACTIVE with
    // zero active provisions before this rule existed): an ACTIVE market must keep at
    // least one active provision.
    if (rest.status === 'ACTIVE' && !provisions.some((item) => item.status === 'ACTIVE')) {
      toast.error(m_t('configs.market.activation-requires-active-provision'));
      return;
    }

    const marketInput = cleanEmptyParams({
      id,
      ...rest,
      // The always-present code, not the nullable meta: without a currency the
      // order values would be taken for IRR and converted toman → rial.
      quoteCurrency: marketConfigs?.quoteCurrency,
    }) as MappedUpdateMarketConfigsInput;
    const feeInput = {
      buy_fee_rate,
      sell_fee_rate,
      minimum_buy_fee_amount,
      minimum_sell_fee_amount,
    };

    // An active market needs an active provision already saved, so the provisions
    // go first. Otherwise the market goes first, so a provision switched off
    // afterwards never leaves an active market without one. The fee config does
    // not depend on the provisions.
    const activatesMarket = rest.status === 'ACTIVE';

    try {
      if (activatesMarket) {
        await saveProvisions(provisions, { createProvision, updateProvision });
        await updateMarket(marketInput);
        await saveFeeConfig(feeInput);
      } else {
        await updateMarket(marketInput);
        await saveFeeConfig(feeInput);
        await saveProvisions(provisions, { createProvision, updateProvision });
      }

      push(paths.configs.markets.root);
    } catch (error) {
      // The API error toast is shown globally by the axios interceptor. Stay on the
      // page, and refetch so the form picks up whatever did save (a created
      // provision's id above all — resubmitting without it would create it twice).
      console.error(error);
      queryClient.invalidateQueries({ queryKey: ['provisions'] });
      queryClient.invalidateQueries({ queryKey: ['markets', 'market', id] });
      queryClient.invalidateQueries({ queryKey: ['fee-configs'] });
    }
  };

  // Most of this form's fields are carried, not typed: an error on one of them has
  // no input to show it, so surface it rather than let submit do nothing.
  const onInvalid = (errors: FieldErrors<DetailsConfigFormValues>) => {
    console.error(errors);
    toast.error(m_t('configs.market.form-invalid'));
  };

  // =========================== INVALIDATE QUERIES =========================== //
  useEffect(
    () => () => {
      queryClient.invalidateQueries({ queryKey: ['provisions'] });
      queryClient.invalidateQueries({ queryKey: ['markets'] });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // ===================== FORM RESET HANDLER ===================== //
  const resetFormHandler = () => {
    if (!marketConfigs) return;
    methods.reset(marketConfigs);
    if (!feeConfig) return;
    methods.setValue('buy_fee_rate', feeConfig.buyFeeRate);
    methods.setValue('sell_fee_rate', feeConfig.sellFeeRate);
    methods.setValue('minimum_buy_fee_amount', feeConfig.minimumBuyFeeAmount);
    methods.setValue('minimum_sell_fee_amount', feeConfig.minimumSellFeeAmount);
  };

  // ===================== SET OLD DATA IN FORM ===================== //
  useEffect(() => {
    if (!marketConfigs) return;
    resetFormHandler();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [marketConfigs]);

  // ===================== SET FEE CONFIG IN FORM ===================== //
  // Fee rates live in a separate config (per currency pair); fill them once loaded.
  useEffect(() => {
    if (!feeConfig) return;
    resetFormHandler();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [feeConfig]);

  return (
    <Box>
      <LoadingSection show={isFetching} />
      <CustomBreadcrumbs
        links={[
          { name: t('configs'), href: paths.configs.root },
          {
            name: `${marketConfigs?.baseCurrencyData?.persian_name} / ${marketConfigs?.quoteCurrencyData?.persian_name}`,
          },
        ]}
        sx={{ my: 3 }}
      />
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit, onInvalid)}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12 }}>
            <MarketConfigsTopBox
              logoUrl={marketConfigs?.baseCurrencyData?.logo_url}
              title={`${marketConfigs?.baseCurrencyData?.persian_name}${' '}/${' '}${marketConfigs?.quoteCurrencyData?.persian_name}`}
              mode={editMode ? 'EDIT' : null}
              onCancel={() => {
                setEditMode(false);
                resetFormHandler();
              }}
              inProgress={mutationLoading}
              onEdit={() => {
                setEditMode(true);
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <MarketInformationForm
              isEditMode={!mutationLoading && editMode}
              quoteCurrency={marketConfigs?.quoteCurrencyData?.code as CurrencyType}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <MarketProvidersForm mode={editMode && !mutationLoading ? 'EDIT' : null} />
          </Grid>
        </Grid>
      </Form>
    </Box>
  );
};

export default EditMarket;
