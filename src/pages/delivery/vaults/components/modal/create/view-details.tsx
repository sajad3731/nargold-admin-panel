import type { FC } from 'react';

import { Avatar, Divider, Grid, Stack, Typography } from '@mui/material';

import type { VaultStatusType } from '@/api/generated/api';
import { TChip } from '@/components/translated-chip';
import { BooleanChipMapper, VaultsStatusChipMapper } from '@/constants/chips';
import type { MappedVaultDetail } from '@/domains/delivery/mappers/vault-detail.mapper';
import { useTranslate } from '@/locales';

// ─────────────────────────────────────────────────────────────────────────────
// Read-only details layout for the vault modal's 'view' mode (اطلاعات خزانه).
// Mirrors the form's fields but as label/value pairs, with the three switches
// shown as فعال/غیرفعال status chips in a footer row.
// ─────────────────────────────────────────────────────────────────────────────

// One label-above-value pair.
const Row: FC<{ label: string; value?: string | null | undefined }> = ({ label, value }) => (
  <Stack sx={{ rowGap: 0.5 }}>
    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
      {label}
    </Typography>
    <Typography variant="subtitle1">{value ?? '-'}</Typography>
  </Stack>
);

// One label-above-status-chip pair (footer).
const StatusItem: FC<{ label: string; status: boolean | VaultStatusType }> = ({
  label,
  status,
}) => (
  <Stack sx={{ rowGap: 0.75, alignItems: 'center' }}>
    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
      {label}
    </Typography>
    <TChip
      {...(typeof status !== 'boolean'
        ? VaultsStatusChipMapper[status]
        : BooleanChipMapper[`${status}`])}
      size="small"
    />
  </Stack>
);

type ViewDetailsProps = {
  detail: MappedVaultDetail;
};

export const ViewDetails: FC<ViewDetailsProps> = ({ detail }) => {
  const { t } = useTranslate('common');

  return (
    <Stack sx={{ rowGap: 3 }}>
      {/* Name + logo */}
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center', justifyContent: 'start' }}>
        <Avatar src={detail.logo_file?.url ?? undefined} sx={{ width: 64, height: 64 }} />
        <Row label={t('vault-name')} value={detail.name} />
      </Stack>

      <Row label={t('responsible-name')} value={detail.representative_name} />
      <Row label={t('address')} value={detail.full_address} />
      <Row label={t('phone-number')} value={detail.contact_phone} />
      <Row label={t('contact-number')} value={detail.contact_landline_number} />
      <Row label={t('dedicated-code')} value={detail.code} />
      <Row label={t('city')} value={detail.city} />
      <Row label={t('working-hours')} value={detail.working_hours} />
      <Row label={t('vault-status-type')} value={t(`vaults-status-types.${detail.status_type}`)} />

      <Divider />

      <Grid container spacing={0.5} sx={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <Grid size={{ xs: 6, sm: 3 }}>
          <StatusItem label={t('home-delivery')} status={detail.is_shipment_enabled} />
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <StatusItem label={t('in-person-delivery')} status={detail.is_pickup_enabled} />
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <StatusItem label={t('vault-status')} status={detail.status_type === 'ACTIVE'} />
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <StatusItem label={t('display-status')} status={detail.display_to_user} />
        </Grid>
      </Grid>
    </Stack>
  );
};
