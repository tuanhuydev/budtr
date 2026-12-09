import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import {
  Box,
  IconButton,
  Skeleton,
  SxProps,
  Theme,
  Typography,
  useTheme,
} from '@mui/material';
import { useMemo, useState } from 'react';

import { WidgetCard } from '@/components/ui/WidgetCard';
import { WidgetError } from '@/components/ui/WidgetError';
import { getHeatPalette } from '@/configs/heatPalette';
import { PHONE, TOUCH, tabularNums } from '@/configs/theme';
import { useDailySpend } from '@/hooks/api/useDailySpend';
import { useBudtrTranslation } from '@/hooks/useI18n';

import { fill } from '../../../financial-profile/utils/format';
import {
  buildMonthGrid,
  formatCompactAmount,
  formatVnd,
  monthRange,
  toDayKey,
} from '../../utils/spendCalendar';

const WEEKDAYS = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
] as const;

interface SpendCalendarProps {
  today: Date;
}

export const SpendCalendar = ({ today }: SpendCalendarProps) => {
  const { t, i18n } = useBudtrTranslation();
  const theme = useTheme();
  const palette = getHeatPalette(theme.palette.mode);
  const lang = i18n?.language ?? 'en';

  const [view, setView] = useState(() => ({
    year: today.getFullYear(),
    month: today.getMonth(),
  }));
  const { year, month } = view;

  const range = monthRange(year, month, today);
  const { data, isPending: isLoading, isError, refetch } = useDailySpend(range);

  const isCurrentMonth =
    year === today.getFullYear() && month === today.getMonth();
  const todayKey = toDayKey(today);
  const monthLabel = new Intl.DateTimeFormat(lang, {
    month: 'long',
    year: 'numeric',
  }).format(new Date(year, month, 1));

  const byDate = useMemo(
    () => new Map((data?.days ?? []).map(d => [d.date, d.amount])),
    [data]
  );
  const weeks = useMemo(() => buildMonthGrid(year, month), [year, month]);

  const shift = (delta: number) => {
    const d = new Date(year, month + delta, 1);
    setView({ year: d.getFullYear(), month: d.getMonth() });
  };

  const total = data?.total ?? 0;
  const showEmpty = !isLoading && !isError && total === 0;

  return (
    <WidgetCard
      title={t('overview.spendCalendar')}
      subtitle={t('overview.expensesByDay')}
    >
      <Box sx={BodySx}>
        <Box sx={MonthHeaderSx}>
          {isLoading ? (
            <>
              <Skeleton variant='rounded' width={180} height={20} />
              <Skeleton variant='rounded' width={96} height={20} />
            </>
          ) : (
            <>
              <Box sx={MonthNavSx}>
                <IconButton
                  aria-label={t('overview.prevMonth')}
                  onClick={() => shift(-1)}
                  sx={NavButtonSx}
                >
                  <ChevronLeftIcon />
                </IconButton>
                <Typography component='h3' variant='h3' sx={MonthLabelSx}>
                  {monthLabel}
                </Typography>
                <IconButton
                  aria-label={t('overview.nextMonth')}
                  onClick={() => shift(1)}
                  disabled={isCurrentMonth}
                  sx={NavButtonSx}
                >
                  <ChevronRightIcon />
                </IconButton>
              </Box>
              <Box sx={TotalSx}>
                <Typography variant='caption' color='text.secondary'>
                  {t('overview.monthTotal')}
                </Typography>
                <Typography variant='body1' sx={AmountSx}>
                  {isError ? '—' : formatVnd(total)}
                </Typography>
              </Box>
            </>
          )}
        </Box>

        <Box sx={WeekdaysSx}>
          {WEEKDAYS.map(d => (
            <Typography
              key={d}
              variant='caption'
              sx={{ textAlign: 'center', color: palette.textMuted }}
            >
              {t(`daysShort.${d}`)}
            </Typography>
          ))}
        </Box>

        {isError ? (
          <Box sx={{ height: weeks.length * 56 + (weeks.length - 1) * 4 }}>
            <WidgetError
              message={fill(t('overview.calendarError'), { month: monthLabel })}
              onRetry={() => refetch()}
            />
          </Box>
        ) : (
          <Box sx={GridSx}>
            {weeks.flat().map((slot, i) => {
              if (!slot) return <Box key={i} />;
              if (isLoading) {
                return (
                  <Skeleton
                    key={i}
                    variant='rounded'
                    height={56}
                    sx={{ borderRadius: '8px' }}
                  />
                );
              }
              const key = toDayKey(new Date(year, month, slot.day));
              const isToday = key === todayKey;
              const isFuture = key > todayKey;
              const amount = byDate.get(key) ?? 0;

              return (
                <Box
                  key={i}
                  sx={(th: Theme) => ({
                    ...CellSx,
                    ...(isFuture
                      ? { bgcolor: palette.cellFuture }
                      : {
                          bgcolor: 'background.paper',
                          border: `${isToday ? 2 : 1}px solid ${
                            isToday
                              ? th.palette.primary.main
                              : th.palette.divider
                          }`,
                        }),
                  })}
                >
                  <Typography
                    variant='caption'
                    sx={{
                      lineHeight: 1.2,
                      alignSelf: 'flex-start',
                      color: isFuture
                        ? palette.textMuted
                        : isToday
                          ? 'text.primary'
                          : 'text.secondary',
                      fontWeight: isToday ? 700 : 400,
                    }}
                  >
                    {slot.day}
                  </Typography>
                  {isFuture ? null : amount > 0 ? (
                    <Typography sx={CellAmountSx}>
                      {formatCompactAmount(amount)}
                    </Typography>
                  ) : (
                    <Typography
                      variant='body2'
                      sx={{
                        ...CellAmountSx,
                        color: palette.textMuted,
                        fontWeight: 400,
                      }}
                    >
                      –
                    </Typography>
                  )}
                </Box>
              );
            })}
          </Box>
        )}

        {showEmpty ? (
          <Typography variant='body2' color='text.secondary' sx={EmptyNoteSx}>
            {fill(t('overview.calendarEmpty'), { month: monthLabel })}
          </Typography>
        ) : null}
      </Box>
    </WidgetCard>
  );
};

// Styles
const BodySx: SxProps = {
  display: 'flex',
  flexDirection: 'column',
  gap: '16px',
};

const MonthHeaderSx: SxProps = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 1,
};

const MonthNavSx: SxProps = {
  display: 'flex',
  alignItems: 'center',
  gap: 1,
};

const MonthLabelSx: SxProps = {
  minWidth: 120,
  textAlign: 'center',
  textTransform: 'capitalize',
};

const NavButtonSx: SxProps<Theme> = {
  width: 40,
  height: 40,
  borderRadius: '8px',
  border: 1,
  borderColor: 'divider',
  '&.Mui-disabled': { opacity: 0.38 },
  [TOUCH]: { width: 48, height: 48 },
};

const TotalSx: SxProps = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-end',
};

const AmountSx: SxProps = {
  fontWeight: 600,
  ...tabularNums,
};

const WeekdaysSx: SxProps = {
  display: 'grid',
  gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
  gap: '4px',
  mb: '-8px',
};

const GridSx: SxProps = {
  display: 'grid',
  gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
  gridAutoRows: 56,
  gap: '4px',
};

const CellSx = {
  boxSizing: 'border-box',
  height: 56,
  borderRadius: '8px',
  p: '6px 6px 6px 8px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'space-between',
  minWidth: 0,
  [PHONE]: { p: '6px 4px 6px 6px' },
};

const CellAmountSx = {
  fontSize: 13,
  fontWeight: 600,
  color: 'text.primary',
  whiteSpace: 'nowrap',
  lineHeight: 1,
  mb: '4px',
  ...tabularNums,
};

const EmptyNoteSx: SxProps = {
  textAlign: 'center',
};
