import type { FC } from 'react';

import { CircleCheck, TriangleAlert } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { useFormContext, useFormState, useWatch } from 'react-hook-form';

import { Box, CircularProgress } from '@mui/material';

import { keepPreviousData } from '@tanstack/react-query';

import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useTranslate } from '@/locales';

import { Field } from '@/components/hook-form';

import { useSearchAssignablePieces } from '@/domains/delivery/hooks/useSearchAssignablePieces';
import { PRE_ASSIGNED_PIECE } from './schema';

// ─────────────────────────────────────────────────────────────────────────────
// The serial cell of a piece row.
//
// Suggestions are scoped to the row's own line item, debounced, and stripped of
// serials already chosen in other rows so the same piece can't be assigned
// twice. Free text is written straight to the form via `onInputChange`, so the
// field value is always what the user sees.
//
// Matching is done in an effect rather than inline, because the suggestions
// that confirm a typed serial usually arrive *after* the keystroke that
// completed it.
// ─────────────────────────────────────────────────────────────────────────────

interface SerialFieldProps {
  /** Field-array path of the owning row, e.g. `pieces.0`. */
  name: string;
  /** Order the request belongs to — half of the suggestions endpoint's key. */
  orderId?: string;
  /** Line item this piece expands from — the other half. */
  itemId: string;
  /** Serial this piece arrived with, if it was already assigned. */
  assignedSerial: string;
  /** Every row's serial, in row order — this row's own entry is skipped. */
  allSerials: string[];
  /** Position of this row within `allSerials`. */
  index: number;
  disabled: boolean;
}

export const SerialField: FC<SerialFieldProps> = ({
  name,
  orderId,
  itemId,
  assignedSerial,
  allSerials,
  index,
  disabled,
}) => {
  const { t } = useTranslate('common');
  const { control, setValue, trigger } = useFormContext();
  // Serial problems only surface as a message after a submit attempt; until
  // then the ✓/✗ adornment is the live signal, so typing doesn't flash red.
  // Deliberately unscoped: `isSubmitted` is form-wide, and the formState proxy
  // only re-renders on keys actually read, so this costs one render per submit.
  const { isSubmitted } = useFormState({ control });

  const serial: string = useWatch({ control, name: `${name}.serial` }) ?? '';
  const pieceId: string | null = useWatch({ control, name: `${name}.pieceId` }) ?? null;

  const term = useDebouncedValue(serial.trim());

  // An empty term lists everything still assignable for the item, which is what
  // makes "there is no piece for this row" visible before the user types.
  const { data, isFetching } = useSearchAssignablePieces(
    orderId,
    itemId,
    term ? { serial_number: term } : undefined,
    {
      query: {
        enabled: !!orderId && !!itemId && !disabled,
        // Every settled keystroke is a new query key. Without this the list
        // blinks empty on each refetch, which would strand a just-picked serial
        // with no option to match against.
        placeholderData: keepPreviousData,
      },
    }
  );

  const options = useMemo(
    () =>
      (data?.rows ?? []).filter(
        ({ serial_number }) =>
          !allSerials.some((taken, i) => i !== index && taken === serial_number)
      ),
    [data?.rows, allSerials, index]
  );

  // Resolve the typed text against the fetched suggestions. A serial that came
  // in already assigned is valid on sight — it is no longer *assignable*, so it
  // never appears in the options that would otherwise confirm it — but only for
  // as long as the input still holds it; editing it makes it prove itself again.
  useEffect(() => {
    if (disabled) return;

    const next =
      serial && serial === assignedSerial
        ? PRE_ASSIGNED_PIECE
        : (options.find(({ serial_number }) => serial_number === serial)?.id ?? null);

    if (next !== pieceId) setValue(`${name}.pieceId`, next);

    // The schema reports piece problems on the `serial` path, so `serial` is
    // what has to be revalidated — validating `pieceId` would leave a resolved
    // serial showing a stale "not found".
    if (isSubmitted) trigger(`${name}.serial`);
  }, [options, serial, assignedSerial, pieceId, disabled, isSubmitted, name, setValue, trigger]);

  const isValid = !!pieceId;
  // While the debounce is still catching up, the current pieceId is stale — say
  // nothing rather than flash a ✗ at someone mid-serial.
  const isSettling = !!serial && (isFetching || term !== serial.trim());
  const showStatus = !disabled && !!serial;

  const statusColor = isValid ? 'success.main' : 'error.main';

  const adornment = (() => {
    if (!showStatus) return null;
    if (isSettling) return <CircularProgress size={16} />;
    return (
      <Box sx={{ display: 'flex', color: statusColor }}>
        {isValid ? <CircleCheck size={18} /> : <TriangleAlert size={18} />}
      </Box>
    );
  })();

  return (
    <Field.Autocomplete
      disableClearable
      freeSolo
      size="small"
      name={`${name}.serial`}
      label={t('piece-serial-placeholder')}
      disabled={disabled}
      options={options}
      loading={isFetching}
      endAdornment={adornment}
      // Filtering happens server-side; keep MUI from re-filtering on top.
      filterOptions={(x) => x}
      getOptionLabel={(option) => (typeof option === 'string' ? option : option.serial_number)}
      isOptionEqualToValue={(option, value) =>
        option.serial_number === (typeof value === 'string' ? value : value.serial_number)
      }
      noOptionsText={t('no-assignable-piece')}
      inputValue={serial}
      // Without `valueKey` the wrapper would store the whole option object, so
      // picking one is flattened to its serial here.
      onChange={(_event, next) =>
        setValue(`${name}.serial`, typeof next === 'string' ? next : (next?.serial_number ?? ''))
      }
      // Free text has to reach the form too, not just picked options. MUI also
      // fires this with reason 'reset' to sync the input back to `value`; an
      // empty reset would wipe a serial the user just picked, so ignore it.
      onInputChange={(_event, next, reason) => {
        if (reason === 'reset' && !next) return;
        setValue(`${name}.serial`, next);
      }}
      slotProps={{
        // Figma colors the value itself, not just the adornment.
        textField: {
          sx: {
            ...(showStatus && !isSettling && { '& .MuiInputBase-input': { color: statusColor } }),
          },
        },
      }}
    />
  );
};
