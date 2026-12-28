import { Box, LinearProgress, SxProps, Theme, Typography } from '@mui/material';

import { useGoToTab } from '@/components/layout/TabNavigationContext';
import { WidgetCard } from '@/components/ui/WidgetCard';
import { WidgetError } from '@/components/ui/WidgetError';
import { tabularNums, washBg } from '@/configs/theme';
import {
  EditButton,
  Hint,
} from '@/features/financial-profile/components/shared';
import { fill, formatMoney } from '@/features/financial-profile/utils/format';
import {
  useFinancialProfile,
  useProfileMonthSpend,
} from '@/hooks/api/useFinancialProfile';
import { useCategoryColor } from '@/hooks/useCategoryColor';
import { useBudtrTranslation } from '@/hooks/useI18n';
import { formatChartValue } from '@/utils/transactionFormatter';

import {
  checkPlan,
  type PlanCheck as PlanCheckResult,
  type PlanCheckRow,
  type PlanStatus,
} from '../../utils/planCheck';
import { toDayKey } from '../../utils/spendCalendar';

import { SetupPrompt } from './SetupPrompt';

const MAX_ROWS = 3;

const BAR_COLOR = { over: 'error', close: 'warning', ok: 'success' } as const;

interface PlanCheckProps {
  today: Date;
}

export const PlanCheck = ({ today }: PlanCheckProps) => {
  const { t, i18n } = useBudtrTranslation();
  const goToTab = useGoToTab();
  const profile = useFinancialProfile();
  const spend = useProfileMonthSpend(toDayKey(today).slice(0, 7));

  const title = t('overview.planCheck.title');
  const openProfile = () => goToTab('profile');
  const month = new Intl.DateTimeFormat(i18n?.language ?? 'en', {
    month: 'long',
    year: 'numeric',
  }).format(today);

  // `undefined` while loading; `[]` without a profile or without a plan.
  const plan = profile.data && (profile.data.profile?.plannedSpending ?? []);

  if (plan?.length === 0) {
    return (
      <WidgetCard title={title}>
        <SetupPrompt
          hint={t('overview.planCheck.setupHint')}
          action={t('overview.planCheck.setup')}
          onClick={openProfile}
        />
      </WidgetCard>
    );
  }
  if (plan && spend.data) {
    return (
      <WidgetCard
        title={title}
        subtitle={<Box sx={MonthSx}>{month}</Box>}
        action={
          <EditButton
            onClick={openProfile}
            label={t('overview.planCheck.open')}
          />
        }
      >
        <Result check={checkPlan(plan, spend.data.items)} />
      </WidgetCard>
    );
  }
  const failed = [profile, spend].filter(query => query.isError);
  if (failed.length > 0) {
    return (
      <WidgetCard title={title}>
        <WidgetError
          message={t('overview.planCheck.loadFailed')}
          onRetry={() => failed.forEach(query => query.refetch())}
          minHeight={160}
        />
      </WidgetCard>
    );
  }
  return <WidgetCard title={title} loading />;
};

const Result = ({ check }: { check: PlanCheckResult }) => {
  const { t } = useBudtrTranslation();
  const { overCount, rows, unplanned } = check;

  return (
    <>
      <Typography variant='body1' sx={{ fontWeight: 600 }}>
        {fill(
          t(
            overCount > 0
              ? 'overview.planCheck.overCount'
              : 'overview.planCheck.allWithin'
          ),
          { over: overCount, total: rows.length }
        )}
      </Typography>
      <Box sx={ListSx}>
        {rows.slice(0, MAX_ROWS).map(row => (
          <CategoryRow key={row.category} row={row} />
        ))}
      </Box>
      {unplanned > 0 && (
        <Hint>
          {fill(t('overview.planCheck.unplanned'), {
            amount: formatMoney(unplanned),
          })}
        </Hint>
      )}
    </>
  );
};

const CategoryRow = ({ row }: { row: PlanCheckRow }) => {
  const { t } = useBudtrTranslation();
  const categoryColor = useCategoryColor();
  const name = t(`categories.${row.category}`);

  return (
    <Box>
      <Box sx={RowSx}>
        <Box sx={NameSx}>
          <Box sx={{ ...DotSx, bgcolor: categoryColor(row.category) }} />
          <Typography variant='body1'>{name}</Typography>
          <Typography variant='body2' color='text.secondary' sx={AmountSx}>
            {formatChartValue(row.actual)} / {formatChartValue(row.planned)}
          </Typography>
        </Box>
        <Typography variant='body2' sx={statusSx(row.status)}>
          {row.status === 'over'
            ? fill(t('overview.planCheck.over'), {
                amount: row.overBy.toLocaleString(),
              })
            : fill(t('overview.planCheck.used'), { percent: row.percent })}
        </Typography>
      </Box>
      <LinearProgress
        variant='determinate'
        aria-label={name}
        value={Math.min(row.percent, 100)}
        color={BAR_COLOR[row.status]}
        sx={BarSx}
      />
    </Box>
  );
};

// Styles
// Vietnamese month names are lower case; same treatment as Spend Calendar.
const MonthSx: SxProps = { textTransform: 'capitalize' };

const ListSx: SxProps = {
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
  my: 2,
};

const RowSx: SxProps = {
  display: 'flex',
  alignItems: 'baseline',
  justifyContent: 'space-between',
  gap: 1,
  mb: 1,
};

const NameSx: SxProps = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'baseline',
  columnGap: 1,
  minWidth: 0,
};

const DotSx: SxProps = {
  width: 8,
  height: 8,
  borderRadius: '50%',
  flexShrink: 0,
  alignSelf: 'center',
};

const AmountSx: SxProps = { whiteSpace: 'nowrap', ...tabularNums };

const statusSx = (status: PlanStatus) => (theme: Theme) => ({
  ...tabularNums,
  fontWeight: 600,
  whiteSpace: 'nowrap',
  color: {
    over: theme.palette.error.main,
    // Amber text on white is 3.2:1; same darker amber as the theme's chips.
    close:
      theme.palette.mode === 'light' ? '#B45309' : theme.palette.warning.main,
    ok: theme.palette.text.secondary,
  }[status],
});

const BarSx: SxProps<Theme> = {
  height: 8,
  borderRadius: 1,
  bgcolor: washBg,
};
