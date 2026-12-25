import type { GetUserReferralSummaryOutputDTOV1 } from '@/api/generated/api';
import type { FC } from 'react';
import type { InviteesFilterValue } from '../constants';

import { ToggleButton, ToggleButtonGroup } from '@mui/material';

import { useTranslate } from '@/locales';

import { INVITEES_FILTER } from '../constants';

// ----------------------------------------------------------------------

interface InviteesFilterProps {
  value: InviteesFilterValue;
  onChange: (value: InviteesFilterValue) => void;
  /** Supplies the per-option counts; options go without one while it is absent. */
  summary?: GetUserReferralSummaryOutputDTOV1;
}

export const InviteesFilter: FC<InviteesFilterProps> = ({ value, onChange, summary }) => {
  const { t } = useTranslate('common');

  const buttonSx = { px: 1.5, py: 0.5, borderRadius: 1, typography: 'caption' } as const;

  const options = [
    { value: INVITEES_FILTER.ALL, label: t('all'), count: summary?.total_referees },
    {
      value: INVITEES_FILTER.AUTHED,
      label: t('kyc-verified'),
      count: summary?.total_referees_authed,
    },
    {
      value: INVITEES_FILTER.NOT_AUTHED,
      label: t('kyc-not-verified'),
      count: summary?.total_referees_not_authed,
    },
  ];

  return (
    <ToggleButtonGroup
      exclusive
      size="small"
      value={value}
      // A click on the selected button reports `null`; the filter always holds one option.
      onChange={(_event, next: InviteesFilterValue | null) => next && onChange(next)}
      sx={{ gap: 1, border: 'none', mb: 2, flexWrap: 'wrap' }}
    >
      {options.map((option) => (
        <ToggleButton key={option.value} value={option.value} sx={buttonSx}>
          {option.count == null ? option.label : `${option.label} (${option.count})`}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
};
