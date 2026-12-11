import { Box, Chip, Popover, SxProps, Typography } from '@mui/material';
import { PieChart } from '@mui/x-charts/PieChart';
import { useMemo, useState } from 'react';

import { DateRangePicker, DateRange } from '@/components/DateRangePicker';
import { ChartLegend } from '@/components/ui/ChartLegend';
import { WidgetCard } from '@/components/ui/WidgetCard';
import { tabularNums } from '@/configs/theme';
import { useTransactions } from '@/hooks/api/useTransactions';
import { useCategoryColor } from '@/hooks/useCategoryColor';
import { useDisplayCurrency } from '@/hooks/useDisplayCurrency';
import { fromMinor, formatMoney } from '@/shared/lib/money';
import { Period, getPeriodRange } from '@/utils/period';
import { formatChartValue } from '@/utils/transactionFormatter';
import { summarizeByCurrency } from '@/utils/transactionTotals';

import { useBudtrTranslation } from '../../../hooks/useI18n';

export type TimePeriod = Period;

// Longest formatted total that fits inside the donut: "9,999,999".
const MAX_TOTAL_CHARS = 9;

interface MoneyMixProps {
  today: Date;
}

const PERIOD_OPTIONS: Array<{ value: TimePeriod; labelKey: string }> = [
  { value: 'today', labelKey: 'overview.today' },
  { value: 'week', labelKey: 'overview.thisWeek' },
  { value: 'month', labelKey: 'overview.thisMonth' },
  { value: 'year', labelKey: 'overview.thisYear' },
  { value: 'custom', labelKey: 'overview.custom' },
];

export const MoneyMix = ({ today }: MoneyMixProps) => {
  const categoryColor = useCategoryColor();
  const { t } = useBudtrTranslation();
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>('today');
  const [customDateRange, setCustomDateRange] = useState<DateRange>({
    startDate: null,
    endDate: null,
  });
  const [anchor, setAnchor] = useState<null | HTMLElement>(null);

  const { start, end } = getPeriodRange(selectedPeriod, today, customDateRange);
  const { data: transactionsData, isLoading } = useTransactions({
    startDate: start,
    endDate: end,
  });

  const [displayCurrency] = useDisplayCurrency();
  const [chosenCurrency, setChosenCurrency] = useState<string | null>(null);

  // Currencies are never added together: one donut per currency.
  const groups = useMemo(
    () =>
      summarizeByCurrency(
        transactionsData?.transactions ?? [],
        displayCurrency
      ).filter(group => group.expenseMinor > 0),
    [transactionsData, displayCurrency]
  );
  const group = groups.find(g => g.currency === chosenCurrency) ?? groups[0];
  const currency = group?.currency ?? displayCurrency;

  const chartData = useMemo(
    () =>
      (group?.categories ?? []).map(item => ({
        id: item.category,
        label: item.category
          ? t(`categories.${item.category}`)
          : t('categories.OTHER'),
        value: item.amount,
        minor: item.minor,
        color: categoryColor(item.category),
      })),
    [group, t]
  );

  const totalMinor = group?.expenseMinor ?? 0;
  const total = fromMinor(totalMinor, currency);
  const fullTotal = formatMoney(total, currency);
  const shortTotal =
    fullTotal.length > MAX_TOTAL_CHARS ? formatChartValue(total) : fullTotal;

  const handleCustomChange = (range: DateRange) => {
    setCustomDateRange(range);
    if (range.startDate && range.endDate) {
      setSelectedPeriod('custom');
      setAnchor(null);
    }
  };

  const legendItems = chartData.map(item => ({
    id: item.id,
    label: `${item.label} ${totalMinor ? ((item.minor / totalMinor) * 100).toFixed(1) : 0}%`,
    color: item.color,
  }));

  const action = (
    <>
      {PERIOD_OPTIONS.map(option => {
        const active = selectedPeriod === option.value;
        return (
          <Chip
            key={option.value}
            component='button'
            size='small'
            clickable
            aria-pressed={active}
            label={t(option.labelKey)}
            variant={active ? 'filled' : 'outlined'}
            color={active ? 'primary' : 'default'}
            onClick={e =>
              option.value === 'custom'
                ? setAnchor(e.currentTarget)
                : setSelectedPeriod(option.value)
            }
          />
        );
      })}
      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Box sx={{ p: 2 }}>
          <DateRangePicker
            value={customDateRange}
            onChange={handleCustomChange}
          />
        </Box>
      </Popover>
    </>
  );

  return (
    <WidgetCard
      title={t('overview.todayMoneyMix')}
      action={action}
      loading={isLoading}
      empty={chartData.length === 0}
    >
      <Box sx={ChartContainerSx} aria-label={t('overview.todayMoneyMix')}>
        <Box sx={DonutSx}>
          <PieChart
            series={[
              {
                data: chartData,
                innerRadius: 60,
                outerRadius: 84,
                paddingAngle: 2,
                cornerRadius: 3,
                valueFormatter: item => formatMoney(item.value, currency),
              },
            ]}
            width={180}
            height={180}
            hideLegend
          />
          <Box sx={CenterTotalSx}>
            <Typography variant='caption' color='text.secondary'>
              {t('overview.total')}
            </Typography>
            <Typography sx={TotalSx} title={fullTotal} aria-label={fullTotal}>
              {shortTotal}
            </Typography>
          </Box>
        </Box>
        <ChartLegend items={legendItems} centered />
        {groups.length > 1 && (
          <Box sx={CurrencyRowSx} role='group'>
            {groups.map(g => (
              <Chip
                key={g.currency}
                component='button'
                size='small'
                clickable
                aria-pressed={g.currency === currency}
                label={g.currency}
                variant={g.currency === currency ? 'filled' : 'outlined'}
                color={g.currency === currency ? 'primary' : 'default'}
                onClick={() => setChosenCurrency(g.currency)}
              />
            ))}
          </Box>
        )}
      </Box>
    </WidgetCard>
  );
};

// Styles
const CurrencyRowSx: SxProps = {
  display: 'flex',
  gap: 0.5,
  mt: 1,
};

const ChartContainerSx: SxProps = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
};

const DonutSx: SxProps = {
  position: 'relative',
  width: 180,
  height: 180,
};

const CenterTotalSx: SxProps = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  textAlign: 'center',
  pointerEvents: 'none',
};

const TotalSx: SxProps = {
  fontSize: 22,
  lineHeight: 1.15,
  fontWeight: 700,
  whiteSpace: 'nowrap',
  // Hover shows the full amount when it is abbreviated.
  pointerEvents: 'auto',
  ...tabularNums,
};
