import type { RHFAutocompleteProps } from '@/components/hook-form';

export interface CurrenciesAutoCompleteProps extends Omit<RHFAutocompleteProps, 'options'> {
  options?: RHFAutocompleteProps['options'] | null;
  showOnlyQuote?: boolean;
  /** List every base currency the config API returns, not just the tradable GOLD18/SILVER999 pair. */
  allCurrencies?: boolean;
}
