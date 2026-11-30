import CalendarIcon from '@mui/icons-material/CalendarTodayOutlined';
import ArrowIcon from '@mui/icons-material/ExpandMore';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Menu,
  MenuItem,
  SxProps,
} from '@mui/material';
import { format, parseISO } from 'date-fns';
import { useState } from 'react';

import { DateRange, DateRangePicker } from '@/components/DateRangePicker';
import { useBudtrTranslation } from '@/hooks/useI18n';

import {
  formatPeriod,
  Period,
  PeriodPreset,
  presetPeriod,
} from '../utils/period';

const PRESETS: Array<[PeriodPreset, string]> = [
  ['thisMonth', 'overview.thisMonth'],
  ['lastMonth', 'overview.lastMonth'],
  ['thisYear', 'overview.thisYear'],
  ['allTime', 'overview.allTime'],
];

interface PeriodButtonProps {
  value: Period;
  onChange: (period: Period) => void;
  /** Set while `start:` / `end:` typed in search take over. */
  disabled?: boolean;
}

const toDate = (day?: string) => (day ? parseISO(day) : null);
const toDay = (date: Date | null) =>
  date ? format(date, 'yyyy-MM-dd') : undefined;

export const PeriodButton = ({
  value,
  onChange,
  disabled,
}: PeriodButtonProps) => {
  const { t, i18n } = useBudtrTranslation();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [customOpen, setCustomOpen] = useState(false);

  const selectPreset = (preset: PeriodPreset) => {
    onChange(presetPeriod(preset));
    setAnchor(null);
  };

  const openCustom = () => {
    setAnchor(null);
    setCustomOpen(true);
  };

  const handleRange = ({ startDate, endDate }: DateRange) =>
    onChange({ start: toDay(startDate), end: toDay(endDate) });

  return (
    <>
      <Button
        variant='outlined'
        color='inherit'
        disabled={disabled}
        onClick={event => setAnchor(event.currentTarget)}
        startIcon={<CalendarIcon />}
        endIcon={<ArrowIcon />}
        sx={ButtonSx}
      >
        {formatPeriod(value, i18n?.language ?? 'en', t('overview.allTime'))}
      </Button>

      <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)}>
        {PRESETS.map(([preset, labelKey]) => (
          <MenuItem key={preset} onClick={() => selectPreset(preset)}>
            {t(labelKey)}
          </MenuItem>
        ))}
        <MenuItem onClick={openCustom}>{t('overview.custom')}</MenuItem>
      </Menu>

      <Dialog open={customOpen} onClose={() => setCustomOpen(false)} fullWidth>
        <DialogTitle>{t('overview.custom')}</DialogTitle>
        <DialogContent>
          <DateRangePicker
            value={{
              startDate: toDate(value.start),
              endDate: toDate(value.end),
            }}
            onChange={handleRange}
            sx={PickerSx}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCustomOpen(false)}>
            {t('common.done')}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

const ButtonSx: SxProps = {
  flexShrink: 0,
  px: 1.5,
  borderColor: 'divider',
  whiteSpace: 'nowrap',
};

// Room for the floating labels above the fields.
const PickerSx: SxProps = { pt: 1 };
