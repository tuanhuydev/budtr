import { Box, Paper, SxProps } from '@mui/material';
import { useState } from 'react';
import { createPortal } from 'react-dom';

import { DateRange } from '@/components/DateRangePicker';
import { useSavingsProgress } from '@/hooks/api/useCharts';
import { usePeriodSummary } from '@/hooks/usePeriodSummary';
import { Period } from '@/utils/period';

import { HeaderStats } from './HeaderStats';

interface BudtrHeaderProps {
  /**
   * The shell's appbar slot. `null` while the shell is still creating it,
   * `undefined` when there is none (standalone, or an older shell).
   */
  slot?: HTMLElement | null;
}

export const BudtrHeader = ({ slot }: BudtrHeaderProps) => {
  const [today] = useState(() => new Date());
  const [period, setPeriod] = useState<Period>('week');
  const [customRange, setCustomRange] = useState<DateRange>({
    startDate: null,
    endDate: null,
  });
  const { summary, isLoading } = usePeriodSummary(period, today, customRange);
  const { data: savings, isLoading: savingsLoading } = useSavingsProgress();

  const stats = (
    <HeaderStats
      period={period}
      customRange={customRange}
      onPeriodChange={setPeriod}
      onCustomRangeChange={setCustomRange}
      summary={summary}
      loading={isLoading}
      savingsRate={savings?.projectedSavingsRate}
      savingsLoading={savingsLoading}
    />
  );

  if (slot === null) return null;
  if (slot) return createPortal(stats, slot);
  return (
    <Paper variant='outlined' component='header' sx={InlineSx}>
      <Box sx={{ display: 'flex', width: '100%' }}>{stats}</Box>
    </Paper>
  );
};

// Styles
const InlineSx: SxProps = {
  display: 'flex',
  px: 1.5,
  py: 1,
};
