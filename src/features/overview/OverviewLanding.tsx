import {
  Box,
  SxProps,
  CircularProgress,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { startOfDay, endOfDay, addDays } from 'date-fns';
import { ComponentType, lazy, Suspense, useState, useEffect } from 'react';

import { WidgetSurfaceContext } from '@/components/ui/WidgetSurfaceContext';
import { CHART_HEIGHT } from '@/configs/chartTheme';

import { useAssets } from '../../hooks/api/useAssets';
import { useTransactions } from '../../hooks/api/useTransactions';

import { DailySpendContainer } from './components/DailySpendContainer';
import { CategoryBreakdown } from './components/insights/CategoryBreakdown';
import { ChartSkeleton } from './components/insights/ChartSkeleton';
import { FinancialRecap } from './components/profile/FinancialRecap';
import { PlanCheck } from './components/profile/PlanCheck';
import { Row, Row3 } from './components/Row';
import { SpendCalendar } from './components/spend/SpendCalendar';
import { TopTransactions } from './components/TopTransactions';

/**
 * Chart widgets pull in @mui/x-charts, so each loads on demand (react.dev:
 * lazy + Suspense). Wrapped once at module level, never inside a component.
 */
const lazyWidget = (load: () => Promise<{ default: ComponentType }>) => {
  const Widget = lazy(load);
  const Wrapped = () => (
    <Suspense fallback={<ChartSkeleton width='100%' height={CHART_HEIGHT} />}>
      <Widget />
    </Suspense>
  );
  return Wrapped;
};

const MoneyMixWidget = lazy(() =>
  import('./components/MoneyMix').then(m => ({ default: m.MoneyMix }))
);
const SpendingTrends = lazyWidget(() =>
  import('./components/insights/SpendingTrends').then(m => ({
    default: m.SpendingTrends,
  }))
);
const SavingsProgress = lazyWidget(() =>
  import('./components/insights/SavingsProgress').then(m => ({
    default: m.SavingsProgress,
  }))
);
const MonthlyComparison = lazyWidget(() =>
  import('./components/insights/MonthlyComparison').then(m => ({
    default: m.MonthlyComparison,
  }))
);
const WeeklyComparison = lazyWidget(() =>
  import('./components/WeeklyComparison').then(m => ({
    default: m.WeeklyComparison,
  }))
);

export const OverviewLanding = () => {
  const isXl = useMediaQuery(useTheme().breakpoints.up('xl'));
  const [today, setToday] = useState(() => new Date());

  useEffect(() => {
    const now = new Date();
    const msUntilMidnight =
      startOfDay(addDays(now, 1)).getTime() - now.getTime();
    const id = setTimeout(() => setToday(new Date()), msUntilMidnight);
    return () => clearTimeout(id);
  }, [today]);

  // Fetch daily transactions for DailySpendContainer
  const { data: dailyTransactions, isLoading: dailyTransactionsLoading } =
    useTransactions({
      startDate: startOfDay(today),
      endDate: endOfDay(today),
    });

  const { data: assets = [], isLoading: assetsLoading } = useAssets();
  const { data: expenseAssets = [], isLoading: expenseAssetsLoading } =
    useAssets({ expensable: true });

  const transactions = dailyTransactions?.transactions ?? [];

  return (
    <WidgetSurfaceContext.Provider value='flat'>
      <Box sx={GridSx}>
        <Row
          left={
            dailyTransactionsLoading ||
            assetsLoading ||
            expenseAssetsLoading ? (
              <Box sx={LoadingContainerSx}>
                <CircularProgress />
              </Box>
            ) : (
              <DailySpendContainer
                transactions={transactions}
                assets={assets}
                expenseAssets={expenseAssets}
              />
            )
          }
          right={
            <Suspense
              fallback={<ChartSkeleton width='100%' height={CHART_HEIGHT} />}
            >
              <MoneyMixWidget today={today} />
            </Suspense>
          }
        />
        <Row left={<FinancialRecap />} right={<PlanCheck today={today} />} />
        {/* SpendHeatmap held this slot; hidden for now, component kept. */}
        <Row
          left={<SpendingTrends />}
          right={<SpendCalendar today={today} />}
        />
        {isXl ? (
          <>
            <Row3
              a={<CategoryBreakdown />}
              b={<TopTransactions />}
              c={<SavingsProgress />}
            />
            <Row left={<MonthlyComparison />} right={<WeeklyComparison />} />
          </>
        ) : (
          <>
            <Row left={<SavingsProgress />} right={<CategoryBreakdown />} />
            <Row left={<MonthlyComparison />} right={<TopTransactions />} />
            <Row left={<WeeklyComparison />} />
          </>
        )}
      </Box>
    </WidgetSurfaceContext.Provider>
  );
};

// Styles
const LoadingContainerSx: SxProps = {
  width: '100%',
  minHeight: 240,
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
};

const GridSx: SxProps = {
  display: 'flex',
  flexDirection: 'column',
  gap: '1px',
  bgcolor: 'divider',
};
