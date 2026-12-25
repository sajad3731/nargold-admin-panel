import { z } from 'zod';

// ============================= VAULTS — TABLE SEARCH ============================= //
//
// The single search box above the table (جستجو در خزانه‌ها). `search` is the
// vaults endpoint's own free-text query param and is forwarded verbatim — see
// `vaultsSearchConfig` in @/configs/search-configs.

export const getFormSchema = () =>
  z.object({
    search: z.string().optional(),
  });

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  search: '',
};
