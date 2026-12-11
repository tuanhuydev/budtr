import ChevronDownIcon from '@mui/icons-material/ExpandMore';
import { Box, Button, Menu, MenuItem, Popover, SxProps } from '@mui/material';
import { useState } from 'react';

import { DateRange, DateRangePicker } from '@/components/DateRangePicker';
import { useBudtrTranslation } from '@/hooks/useI18n';

import { PERIOD_OPTIONS, PeriodPillsProps } from './PeriodPills';

export const PeriodMenu = ({
  period,
  customRange,
  onPeriodChange,
  onCustomRangeChange,
}: PeriodPillsProps) => {
  const { t } = useBudtrTranslation();
  // Anchor kept in state (callback ref) so it is never read from a ref in render.
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [rangeOpen, setRangeOpen] = useState(false);
  const current = PERIOD_OPTIONS.find(option => option.value === period);

  const handleCustomChange = (range: DateRange) => {
    onCustomRangeChange(range);
    if (range.startDate && range.endDate) {
      onPeriodChange('custom');
      setRangeOpen(false);
    }
  };

  return (
    <>
      <Button
        ref={setAnchorEl}
        variant='outlined'
        size='small'
        endIcon={<ChevronDownIcon />}
        aria-haspopup='menu'
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen(true)}
        sx={ButtonSx}
      >
        <Box component='span' sx={{ mr: 0.5, color: 'text.secondary' }}>
          {t('overview.periodLabel')}:
        </Box>
        {current && t(current.labelKey)}
      </Button>
      <Menu
        open={menuOpen}
        anchorEl={anchorEl}
        onClose={() => setMenuOpen(false)}
      >
        {PERIOD_OPTIONS.map(option => (
          <MenuItem
            key={option.value}
            selected={period === option.value}
            onClick={() => {
              setMenuOpen(false);
              if (option.value === 'custom') setRangeOpen(true);
              else onPeriodChange(option.value);
            }}
          >
            {t(option.labelKey)}
          </MenuItem>
        ))}
      </Menu>
      <Popover
        open={rangeOpen}
        anchorEl={anchorEl}
        onClose={() => setRangeOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Box sx={{ p: 2 }}>
          <DateRangePicker value={customRange} onChange={handleCustomChange} />
        </Box>
      </Popover>
    </>
  );
};

// Styles
const ButtonSx: SxProps = {
  minHeight: 32,
  height: 32,
  px: 1.5,
  borderRadius: 999,
  borderColor: 'divider',
  color: 'text.primary',
  fontSize: 12,
  '@media (max-width: 899.95px)': { minHeight: 32, fontSize: 12 },
};
