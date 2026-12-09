import InboxIcon from '@mui/icons-material/InboxOutlined';
import {
  Box,
  Skeleton,
  SxProps,
  Theme,
  Tooltip,
  Typography,
  useTheme,
} from '@mui/material';
import { addMonths, startOfMonth, subMonths } from 'date-fns';
import { useMemo } from 'react';

import { WidgetCard } from '@/components/ui/WidgetCard';
import { WidgetError } from '@/components/ui/WidgetError';
import { getHeatPalette, HeatPalette } from '@/configs/heatPalette';
import { tabularNums } from '@/configs/theme';
import { useDailySpend } from '@/hooks/api/useDailySpend';
import { useBudtrTranslation } from '@/hooks/useI18n';

import { fill } from '../../../financial-profile/utils/format';
import {
  buildMonthGrid,
  formatVnd,
  heatLevel,
  heatThresholds,
  heatWindow,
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

// Container widths (px) where the block layout changes.
const DESKTOP = '@container (min-width: 560px)';
const XL = '@container (min-width: 820px)';
const MOBILE = '@container (max-width: 559.95px)';

interface SpendHeatmapProps {
  today: Date;
}

export const SpendHeatmap = ({ today }: SpendHeatmapProps) => {
  const { t, i18n } = useBudtrTranslation();
  const theme = useTheme();
  const palette = getHeatPalette(theme.palette.mode);
  const lang = i18n?.language ?? 'en';

  const {
    data,
    isPending: isLoading,
    isError,
    refetch,
  } = useDailySpend(heatWindow(today));

  const todayKey = toDayKey(today);
  const days = useMemo(() => data?.days ?? [], [data]);
  const byDate = useMemo(() => new Map(days.map(d => [d.date, d])), [days]);
  const thresholds = useMemo(
    () => heatThresholds(days.map(d => d.amount)),
    [days]
  );
  const months = useMemo(() => {
    const first = startOfMonth(subMonths(today, 11));
    return Array.from({ length: 12 }, (_, i) => addMonths(first, i));
  }, [today]);

  const total = data?.total ?? 0;
  const isEmpty = !isLoading && !isError && total === 0;

  const busiest = useMemo(
    () =>
      days.reduce<(typeof days)[number] | null>(
        (best, d) => (d.amount > (best?.amount ?? 0) ? d : best),
        null
      ),
    [days]
  );

  const fmtDate = (key: string) =>
    new Intl.DateTimeFormat(lang, {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(`${key}T00:00:00`));

  const last12 = t('overview.heatLast12');
  let summary = last12;
  if (data && total > 0) {
    summary = `${last12} · ${formatVnd(total)} ${t('overview.spent').toLowerCase()}`;
  } else if (isEmpty) {
    summary = `${last12} · ${t('overview.noExpensesYet')}`;
  }

  let summaryValue = '—';
  if (data && total > 0) {
    summaryValue = `${formatVnd(total)} ${t('overview.spent').toLowerCase()}`;
  } else if (isEmpty) {
    summaryValue = t('overview.noExpensesYet');
  }

  const summaryLines = isLoading ? (
    <Skeleton variant='rounded' width={120} height={36} />
  ) : (
    <Box sx={SummarySx}>
      <Typography variant='caption' color='text.secondary'>
        {last12}
      </Typography>
      <Typography variant='body1' sx={SummaryValueSx}>
        {summaryValue}
      </Typography>
    </Box>
  );

  const busiestLine =
    !isLoading && !isError && busiest
      ? fill(t('overview.busiestDay'), {
          date: fmtDate(busiest.date),
          amount: formatVnd(busiest.amount),
        })
      : undefined;

  const weekdayLetters = WEEKDAYS.map(d => Array.from(t(`daysShort.${d}`))[0]);

  let body;
  if (isError) {
    body = (
      <WidgetError
        message={t('overview.heatError')}
        onRetry={() => refetch()}
        minHeight={160}
      />
    );
  } else if (isLoading) {
    body = (
      <Box sx={ContainerSx}>
        <Skeleton variant='rounded' sx={SkeletonGridSx} />
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
          <Skeleton variant='rounded' width={220} height={12} />
        </Box>
      </Box>
    );
  } else {
    body = (
      <Box sx={ContainerSx}>
        <Box role='img' aria-label={summary} sx={BlocksSx}>
          {months.map((m, mi) => {
            const year = m.getFullYear();
            const month = m.getMonth();
            const weeks = buildMonthGrid(year, month);
            const label = new Intl.DateTimeFormat(lang, {
              month: 'short',
            }).format(m);
            const showYear = mi === 0 || month === 0;

            return (
              <Box key={`${year}-${month}`}>
                <Typography variant='caption' sx={MonthLabelSx}>
                  {showYear ? `${label} ${year}` : label}
                </Typography>
                <Box sx={LettersSx}>
                  {weekdayLetters.map((l, i) => (
                    <Typography
                      key={i}
                      variant='caption'
                      sx={{ textAlign: 'center', color: palette.textMuted }}
                    >
                      {l}
                    </Typography>
                  ))}
                </Box>
                <Box sx={CellsSx}>
                  {Array.from({ length: 6 * 7 }, (_, i) => {
                    const slot = weeks[Math.floor(i / 7)]?.[i % 7];
                    if (!slot) return <Box key={i} />;
                    const key = toDayKey(new Date(year, month, slot.day));
                    if (key > todayKey) {
                      return <Box key={i} sx={FutureCellSx} />;
                    }
                    const day = byDate.get(key);
                    const amount = day?.amount ?? 0;
                    const level = heatLevel(amount, thresholds);
                    return (
                      <Tooltip
                        key={i}
                        placement='top'
                        enterDelay={80}
                        title={
                          <Box>
                            <Typography
                              variant='caption'
                              sx={{
                                color: palette.textMuted,
                                display: 'block',
                              }}
                            >
                              {fmtDate(key)}
                            </Typography>
                            {amount > 0 ? (
                              <>
                                <Typography
                                  variant='body2'
                                  sx={{
                                    fontWeight: 700,
                                    color: 'text.primary',
                                    ...tabularNums,
                                  }}
                                >
                                  {formatVnd(amount)}
                                </Typography>
                                <Typography
                                  variant='caption'
                                  sx={{ color: palette.textMuted }}
                                >
                                  {fill(t('overview.txCount'), {
                                    count: day?.count ?? 0,
                                  })}
                                </Typography>
                              </>
                            ) : (
                              <Typography
                                variant='body2'
                                sx={{
                                  fontWeight: 700,
                                  color: 'text.secondary',
                                }}
                              >
                                {t('overview.noSpending')}
                              </Typography>
                            )}
                          </Box>
                        }
                        slotProps={{ tooltip: { sx: TooltipSx } }}
                      >
                        <Box
                          sx={(th: Theme) => ({
                            ...FilledCellSx,
                            bgcolor: palette.heat[level],
                            ...(key === todayKey && {
                              outline: `1.5px solid ${th.palette.primary.main}`,
                              outlineOffset: 0,
                            }),
                          })}
                        />
                      </Tooltip>
                    );
                  })}
                </Box>
              </Box>
            );
          })}
        </Box>

        {isEmpty ? (
          <Box sx={EmptyBlockSx}>
            <InboxIcon
              aria-hidden
              sx={{ fontSize: 32, color: 'text.disabled' }}
            />
            <Typography
              variant='body2'
              sx={{ fontWeight: 700, color: 'text.secondary' }}
            >
              {t('overview.heatEmptyTitle')}
            </Typography>
            <Typography variant='caption' sx={{ color: palette.textMuted }}>
              {t('overview.heatEmptyHint')}
            </Typography>
          </Box>
        ) : (
          <Legend palette={palette} t={t} />
        )}
      </Box>
    );
  }

  return (
    <WidgetCard
      title={t('overview.spendingHeatmap')}
      subtitle={busiestLine}
      action={summaryLines}
    >
      {body}
    </WidgetCard>
  );
};

const Legend = ({
  palette,
  t,
}: {
  palette: HeatPalette;
  t: (key: string) => string;
}) => (
  <Box sx={LegendSx}>
    <Typography
      variant='caption'
      sx={{ color: palette.textMuted, [MOBILE]: { display: 'none' } }}
    >
      {t('overview.heatNote')}
    </Typography>
    <Box sx={LegendKeySx}>
      <Box sx={LegendGroupSx}>
        <Typography variant='caption' sx={{ color: palette.textMuted }}>
          {t('overview.noSpend')}
        </Typography>
        <Box sx={{ ...SwatchSx, bgcolor: palette.heat[0] }} />
      </Box>
      <Box sx={LegendGroupSx}>
        <Typography variant='caption' sx={{ color: palette.textMuted }}>
          {t('overview.less')}
        </Typography>
        <Box sx={{ display: 'flex', gap: '3px' }}>
          {palette.heat.slice(1).map((c, i) => (
            <Box key={i} sx={{ ...SwatchSx, bgcolor: c }} />
          ))}
        </Box>
        <Typography variant='caption' sx={{ color: palette.textMuted }}>
          {t('overview.more')}
        </Typography>
      </Box>
    </Box>
  </Box>
);

// Styles
// Cell size follows the widget's own width, not the viewport.
const ContainerSx: SxProps = {
  containerType: 'inline-size',
  '--cell': '14px',
  '--gap': '2px',
  '--radius': '2px',
  '--per-row': 3,
  '--rows': 4,
};

const SizesSx = {
  [DESKTOP]: { '--cell': '12px', '--per-row': 6, '--rows': 2 },
  [XL]: { '--cell': '17px', '--gap': '3px', '--radius': '3px' },
};

const BlocksSx: SxProps = {
  display: 'grid',
  gridTemplateColumns: 'repeat(var(--per-row), max-content)',
  justifyContent: 'space-between',
  rowGap: '16px',
  ...SizesSx,
};

const SkeletonGridSx: SxProps = {
  width: '100%',
  height:
    'calc(var(--rows) * (16px + 6px + 16px + 4px + 6 * var(--cell) + 5 * var(--gap)) + (var(--rows) - 1) * 16px)',
  ...SizesSx,
};

const SummarySx: SxProps = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-end',
  textAlign: 'right',
};

const SummaryValueSx: SxProps = {
  fontWeight: 600,
  ...tabularNums,
};

const MonthLabelSx: SxProps = {
  display: 'block',
  height: 16,
  lineHeight: '16px',
  fontWeight: 700,
  color: 'text.secondary',
  mb: '6px',
};

const LettersSx: SxProps = {
  display: 'grid',
  gridTemplateColumns: 'repeat(7, var(--cell))',
  columnGap: 'var(--gap)',
  height: 16,
  alignItems: 'center',
  mb: '4px',
  '& > *': { fontSize: 11, lineHeight: '16px' },
};

const CellsSx: SxProps = {
  display: 'grid',
  gridTemplateColumns: 'repeat(7, var(--cell))',
  gridTemplateRows: 'repeat(6, var(--cell))',
  gap: 'var(--gap)',
};

const FilledCellSx = {
  width: 'var(--cell)',
  height: 'var(--cell)',
  borderRadius: 'var(--radius)',
  boxSizing: 'border-box',
};

const FutureCellSx = {
  ...FilledCellSx,
  border: 1,
  borderColor: 'divider',
};

const TooltipSx: SxProps<Theme> = {
  bgcolor: 'background.paper',
  color: 'text.primary',
  border: 1,
  borderColor: 'divider',
  borderRadius: '8px',
  p: '8px 12px',
  boxShadow: '0 4px 16px rgba(16,24,40,.12)',
};

const LegendSx: SxProps = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  flexWrap: 'wrap',
  gap: 1,
  mt: 2,
  [MOBILE]: { justifyContent: 'flex-end' },
};

const LegendKeySx: SxProps = {
  display: 'flex',
  alignItems: 'center',
  gap: '16px',
};

const LegendGroupSx: SxProps = {
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
};

const SwatchSx: SxProps = {
  width: 12,
  height: 12,
  borderRadius: '2px',
};

const EmptyBlockSx: SxProps = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 0.5,
  mt: 3,
  textAlign: 'center',
};
