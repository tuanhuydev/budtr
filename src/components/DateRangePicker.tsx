import { Box, TextField, SxProps } from '@mui/material';
import { useCallback, useState } from 'react';

import { useBudtrTranslation } from '../hooks/useI18n';
import { parseDateInput } from '../utils/formDate';

export interface DateRange {
  startDate: Date | null;
  endDate: Date | null;
}

interface DateRangePickerProps {
  value?: DateRange;
  onChange?: (dateRange: DateRange) => void;
  sx?: SxProps;
  disabled?: boolean;
}

export const DateRangePicker = ({
  value,
  onChange,
  sx,
  disabled,
}: DateRangePickerProps) => {
  const { t } = useBudtrTranslation();
  const [internalValue, setInternalValue] = useState<DateRange>({
    startDate: null,
    endDate: null,
  });

  const dateRange = value ?? internalValue;

  const handleStartDateChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const newDate = parseDateInput(event.target.value);
      const newRange = { ...dateRange, startDate: newDate };
      if (!value) {
        setInternalValue(newRange);
      }
      onChange?.(newRange);
    },
    [dateRange, onChange, value]
  );

  const handleEndDateChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const newDate = parseDateInput(event.target.value);
      const newRange = { ...dateRange, endDate: newDate };

      if (!value) {
        setInternalValue(newRange);
      }
      onChange?.(newRange);
    },
    [dateRange, onChange, value]
  );

  const formatDateForInput = useCallback((date: Date | null) => {
    if (!date) return '';
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }, []);

  // #region Variables
  const containerSx: SxProps = {
    ...sx,
    display: 'flex',
    flexWrap: 'wrap',
    gap: 1,
    alignItems: 'center',
  };

  const inputSx: SxProps = {
    // Below this a date no longer fits, so the second field wraps.
    flex: '1 1 140px',
    minWidth: 0,
    '& .MuiOutlinedInput-root': {
      backgroundColor: 'background.paper',
    },
  };

  return (
    <Box sx={containerSx}>
      <TextField
        type='date'
        disabled={disabled}
        label={t('common.startDate')}
        value={formatDateForInput(dateRange.startDate)}
        onChange={handleStartDateChange}
        slotProps={{
          inputLabel: {
            shrink: true,
          },
        }}
        sx={inputSx}
      />
      {/* Hidden where the second field wraps, which would strand the dash. */}
      <Box
        sx={{
          color: 'text.secondary',
          '@media (max-width: 359.95px)': { display: 'none' },
        }}
      >
        —
      </Box>
      <TextField
        type='date'
        disabled={disabled}
        label={t('common.endDate')}
        value={formatDateForInput(dateRange.endDate)}
        onChange={handleEndDateChange}
        slotProps={{
          inputLabel: {
            shrink: true,
          },
          htmlInput: {
            min: formatDateForInput(dateRange.startDate),
          },
        }}
        sx={inputSx}
      />
    </Box>
  );
};
