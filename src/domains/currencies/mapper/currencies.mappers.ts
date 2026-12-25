import type {
  CurrencyMeta,
  CurrencyType,
  GetCurrenciesConfigOutputDTOV1,
} from '@/api/generated/api';

// ======================== Helper Function ======================== //

export type CurrencyMaker = ReturnType<typeof currencyMaker>;

const currencyMaker = (i: EnhancedCurrencyMeta) => ({
  code: i.code,
  enName: i.english_name,
  faName: i.persian_name,
  label: `${i.persian_name} - ${i.english_name} (${i.code})`,
  logo: i.logo_url,
});

// ======================== Main Function ======================== //

// ------------------------------ types ------------------------------
/**
 * `CurrencyMeta` with its `code` narrowed to the known `CurrencyType` union —
 * the config is keyed by code, so the widened `string` is never what callers
 * actually hold. Everything else (`precision`, `karat`, `unit_in_grams`, …) is
 * inherited so this cannot drift from the generated type.
 */
export interface EnhancedCurrencyMeta extends Omit<CurrencyMeta, 'code'> {
  code: CurrencyType;
}

type EnhancedCurrenciesObject = Record<CurrencyType, EnhancedCurrencyMeta>;

export type MappedCurrencies = ReturnType<typeof mapCurrencies>;

// ------------------------------ function ------------------------------
export const mapCurrencies = (currenciesObject: GetCurrenciesConfigOutputDTOV1) => {
  const metaByCode = currenciesObject as EnhancedCurrenciesObject;
  const array: EnhancedCurrencyMeta[] = Object.values(metaByCode) || [];

  const baseCurrencies = array.map(currencyMaker) || [];
  const quoteCurrencies =
    array.filter(({ can_be_quote_currency }) => can_be_quote_currency).map(currencyMaker) || [];

  return {
    baseCurrencies,
    quoteCurrencies,
    metaByCode,
  };
};
