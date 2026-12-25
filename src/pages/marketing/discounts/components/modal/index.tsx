import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, type FC } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import {
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  InputAdornment,
  MenuItem,
  Stack,
  Typography,
} from '@mui/material';

import { Dialog, type DialogProps } from '@/components/dialog';

import {
  DISCOUNT_TYPE,
  DISCOUNT_USAGE_TYPE,
  DISCOUNT_USER_ACCESS_TYPE,
  TRADE_SIDE,
} from '@/constants/selects';

import { useCreateDiscount } from '@/domains/discounts/hooks/useCreateDiscount';
import { useDiscountDetail } from '@/domains/discounts/hooks/useDiscountDetail';
import { useUpdateDiscount } from '@/domains/discounts/hooks/useUpdateDiscount';
import { useTranslate } from '@/locales';

import { CurrenciesAutoComplete } from '@/components/currencies-auto-complete';
import { Field, Form } from '@/components/hook-form';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import type {
  BodyCreateOtcDiscountApiV1AdminOtcDiscountsPost,
  OTCDiscountType,
} from '@/api/generated/api';
import { Iconify } from '@/components/iconify';
import { LoadingSection } from '@/components/loading-section';
import { cleanEmptyParams } from '@/utils/params';
import { defaultValues, getFormSchema, type FormSchema } from './schema';

interface CreateDiscountModalProps extends DialogProps {
  discountId?: string | null;
}

export const CreateDiscountModal: FC<CreateDiscountModalProps> = ({
  discountId,
  onClose,
  ...dialogProps
}) => {
  const { t } = useTranslate('common');

  // =============================== FORM =============================== //
  const methods = useForm<FormSchema>({
    resolver: zodResolver(getFormSchema(t) as any),
    defaultValues,
  });

  const discountTypeValue = useWatch({ control: methods.control, name: 'discount_type' });
  const usageTypeValue = useWatch({ control: methods.control, name: 'usage_type' });
  const useAccessTypeValue = useWatch({ control: methods.control, name: 'user_access_type' });
  const applyToSideValue = useWatch({ control: methods.control, name: 'applies_to_side' });

  const isPercent = discountTypeValue === 'PERCENTAGE';

  const isEditMode = !!discountId;

  const handleCloseDialog = () => {
    if (!onClose) return;
    methods.reset(defaultValues);
    onClose({}, 'escapeKeyDown');
  };

  // =============================== APIs =============================== //
  const {
    data: discountData,
    isLoading,
    dataUpdatedAt,
  } = useDiscountDetail(discountId ?? null, {
    query: { enabled: Boolean(dialogProps.open && discountId) },
  });
  const { mutate: createDiscount, isPending: createDiscountLoading } =
    useCreateDiscount(handleCloseDialog);
  const { mutate: updateDiscount, isPending: updateDiscountLoading } =
    useUpdateDiscount(handleCloseDialog);

  // =============================== SYNC FORM WITH DIALOG STATE =============================== //

  useEffect(() => {
    if (!dialogProps.open || !discountId || !discountData) return;

    methods.reset(discountData);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataUpdatedAt]);

  // =============================== SUBMIT =============================== //
  const onSubmit = (values: FormSchema) => {
    const enhancedValue = cleanEmptyParams(
      values
    ) as BodyCreateOtcDiscountApiV1AdminOtcDiscountsPost;

    if (discountId) {
      updateDiscount({
        uuid: discountId,
        data: enhancedValue,
      });
    } else {
      createDiscount(enhancedValue);
    }
  };

  // =============================== RENDER =============================== //
  return (
    <Dialog fullWidth maxWidth="sm" {...dialogProps} onClose={handleCloseDialog}>
      <DialogTitle>{t(isEditMode ? 'edit-discount' : 'new-discount-code')}</DialogTitle>
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <DialogContent sx={{ position: 'relative', pt: 2 }}>
          <LoadingSection show={isLoading} />

          <Stack direction="column" sx={{ rowGap: 2 }}>
            {/* code */}
            <Field.Text required name="code" label={t('code')} disabled={isEditMode} />
            {/* discount type */}
            <Field.Select
              name="discount_type"
              label={t('discount-type')}
              required
              onChange={(e) => {
                const value = e.target.value as OTCDiscountType;
                methods.setValue('discount_type', value);
                methods.setValue('value', 0);
              }}
              disabled={isEditMode}
            >
              <MenuItem value="" sx={{ display: 'none' }} />
              {DISCOUNT_TYPE.map(({ label, value }, index) => (
                <MenuItem
                  disabled={value === discountTypeValue}
                  tabIndex={index}
                  key={`discount type select - ${value + index}`}
                  value={value}
                >
                  {t(label)}
                </MenuItem>
              ))}
            </Field.Select>
            {/* value */}
            <Field.Text
              disabled={isEditMode}
              required
              type="number"
              name="value"
              label={isPercent ? t('discount-percentage') : t('discount-value')}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">{isPercent ? '%' : t('toman')}</InputAdornment>
                  ),
                },
              }}
            />
            {/* date */}
            <Stack direction="row" sx={{ gap: 2 }}>
              <Field.DatePicker
                name="valid_from"
                label={t('start-date')}
                clearable
                slotProps={{ textField: { fullWidth: true } }}
              />
              <Field.DatePicker
                name="valid_until"
                label={t('end-date')}
                clearable
                slotProps={{ textField: { fullWidth: true } }}
              />
            </Stack>
            {/* usage type */}
            <Field.Select name="usage_type" label={t('usage-frequency')} disabled={isEditMode}>
              <MenuItem value="" sx={{ display: 'none' }} />
              {DISCOUNT_USAGE_TYPE.map(({ label, value }, index) => (
                <MenuItem
                  disabled={value === usageTypeValue}
                  tabIndex={index}
                  key={`discount type select - ${value + index}`}
                  value={value}
                >
                  {t(label)}
                </MenuItem>
              ))}
            </Field.Select>
            {/* base currency type */}
            <CurrenciesAutoComplete
              name="applies_to_base_currency_type"
              label={t('market')}
              valueKey="code"
              disabled={isEditMode}
            />
            {/* is active */}
            <Stack
              direction="row"
              sx={{
                alignItems: 'center',
                justifyContent: 'space-between',
                border: 0.5,
                borderColor: 'divider',
                borderRadius: 1,
                px: 2,
                py: 1,
              }}
            >
              <Typography
                variant="body2"
                sx={{
                  color: 'text.secondary',
                }}
              >
                {t('status')}
              </Typography>
              {/* ================== STATUS ================== */}
              <Field.Switch name="is_active" label="" />
            </Stack>
            {/* applies to side */}
            <Field.Select
              name="applies_to_side"
              label={t('buy-or-sell')}
              clearable
              disabled={isEditMode}
            >
              <MenuItem value="" sx={{ display: 'none' }} />
              {TRADE_SIDE.map(({ label, value }, index) => (
                <MenuItem
                  tabIndex={index}
                  key={`trade side select - ${value + index}`}
                  value={value}
                  disabled={applyToSideValue === value}
                >
                  {t(label)}
                </MenuItem>
              ))}
            </Field.Select>
            {/* user access type */}
            <Field.Select
              name="user_access_type"
              label={t('users')}
              clearable
              disabled={isEditMode}
            >
              <MenuItem value="" sx={{ display: 'none' }} />
              {DISCOUNT_USER_ACCESS_TYPE.map(({ label, value }, index) => (
                <MenuItem
                  tabIndex={index}
                  key={`trade side select - ${value + index}`}
                  value={value}
                  disabled={useAccessTypeValue === value}
                >
                  {t(label)}
                </MenuItem>
              ))}
            </Field.Select>
            {/* file */}
            {useAccessTypeValue === 'SPECIFIC_USERS' && (
              <Field.Upload
                onDelete={() => methods.resetField('user_uuids_csv_file')}
                name="user_uuids_csv_file"
                accept={{ 'text/csv': ['.csv'] }}
                helperText={t('accept-only-csv-file')}
                placeholder={t('accept-only-csv-file')}
              />
            )}
            {/* user access type */}
            {useAccessTypeValue === 'UTM_USERS' && (
              <Field.Text
                name="utm_campaign"
                label={t('discount-user-access-types.UTM_USERS')}
                helperText={
                  <Stack direction="row" sx={{ alignItems: 'center', gap: 0.5 }}>
                    <Iconify width={14} height={14} icon="solar:info-circle-bold" />
                    <Typography variant="caption">{t('empty-utm-campaign-input')}</Typography>
                  </Stack>
                }
              />
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'end', gap: 1.5 }}>
            <Button type="button" variant="outlined" onClick={handleCloseDialog}>
              {t('cancel')}
            </Button>
            <Can
              perm={
                discountId
                  ? PERM.updateOtcDiscountApiV1AdminOtcDiscountsOtcDiscountUuidPut
                  : PERM.createOtcDiscountApiV1AdminOtcDiscountsPost
              }
            >
              <Button
                type="submit"
                loading={createDiscountLoading || updateDiscountLoading || isLoading}
                variant="contained"
              >
                {t('confirm')}
              </Button>
            </Can>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
