import type { FC } from 'react';
import type { CurrenciesAutoCompleteProps } from './types';

import { useTranslate } from '@/locales';

import { useCurrencies } from '@/domains/currencies/hooks/useCurrencies';
import { Field } from '@/components/hook-form';
import { ShowWithLogo } from '@/components/show-with-logo';

export const CurrenciesAutoComplete: FC<CurrenciesAutoCompleteProps> = ({
  showOnlyQuote,
  allCurrencies,
  valueKey,
  name,
  options,
  ...autoCompleteProps
}) => {
  const { data: currencies, isFetching } = useCurrencies();
  const { t } = useTranslate('common');

  const computedOptions =
    (options ??
      (showOnlyQuote
        ? currencies?.quoteCurrencies
        : allCurrencies
          ? currencies?.baseCurrencies
          : currencies?.baseCurrencies.filter(
              ({ code }) => code === 'GOLD18' || code === 'SILVER999'
            ))) ||
    [];

  return (
    <Field.Autocomplete
      loading={isFetching}
      name={name}
      label={t('all-markets')}
      options={computedOptions}
      valueKey={valueKey ?? 'code'}
      getOptionLabel={(option) => option.faName ?? ''}
      renderValue={(value, _getItemProps, _ownerState) => (
        <ShowWithLogo
          url={value.logo}
          name={value.faName}
          typographyProps={{ sx: { fontSize: 12 } }}
        />
      )}
      renderOption={(props, { logo, faName }) => {
        const { key, ...restProps } = props as any;

        return (
          <li key={key} {...restProps}>
            <ShowWithLogo url={logo} name={faName} typographyProps={{ sx: { fontSize: 12 } }} />
          </li>
        );
      }}
      isOptionEqualToValue={(option, value) => option.code === value?.code}
      clearable
      {...autoCompleteProps}
    />
  );
};
