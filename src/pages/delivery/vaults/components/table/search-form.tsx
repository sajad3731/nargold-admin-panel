import type { FC } from 'react';

import { ArrowRightLeft, CirclePlus } from 'lucide-react';

import { Button, Grid, Stack } from '@mui/material';

import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { Field } from '@/components/hook-form';
import { VAULT_TRANSFER_FLOW_PERMS } from '../modal/transfer/permissions';

// ----------------------------------------------------------------------

interface SearchFormProps {
  onAddVault?: () => void;
  onTransfer?: () => void;
}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = ({ onAddVault, onTransfer }) => {
  const { t } = useTranslate();

  return (
    <Grid
      container
      spacing={2}
      sx={{
        justifyContent: 'space-between',
        alignItems: 'center',
        p: 2,
      }}
    >
      {/* -------- Search (start / right in RTL) -------- */}
      <Grid size={{ xs: 12, md: 4, lg: 3 }}>
        <Field.Text name="search" label={t('search-vaults')} clearable fullWidth />
      </Grid>

      {/* -------- Action buttons (end / left in RTL) -------- */}
      <Grid size={{ xs: 12, md: 'auto' }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          sx={{ alignItems: { xs: 'stretch', sm: 'center' } }}
        >
          {/* The wizard runs create → attach pieces → dispatch, so the button is
              offered only when every leg of that is allowed — otherwise it opens
              a flow that strands a draft transfer. */}
          <Can allOf={VAULT_TRANSFER_FLOW_PERMS}>
            <Button
              variant="outlined"
              startIcon={<ArrowRightLeft size={18} />}
              onClick={onTransfer}
            >
              {t('transfer-between-vaults')}
            </Button>
          </Can>
          <Can perm={PERM.createVaultApiV1AdminDeliveryVaultsPost}>
            <Button variant="soft" startIcon={<CirclePlus size={18} />} onClick={onAddVault}>
              {t('add-a-new-vault')}
            </Button>
          </Can>
        </Stack>
      </Grid>
    </Grid>
  );
};
