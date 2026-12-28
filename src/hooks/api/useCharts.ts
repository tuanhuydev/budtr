import { useQuery } from '@tanstack/react-query';

import { chartsApi } from '../../services/api';
import type {
  BudgetVsActualChart,
  CategoryBreakdownChart,
  MonthlyComparisonChart,
  SavingsProgressChart,
  SpendingTrendsChart,
} from '../../types/charts';
import { useDisplayCurrency } from '../useDisplayCurrency';
import { useApiClient } from '../useShellService';

export const CHARTS_QUERY_KEY = 'charts';

export const useBudgetVsActual = () => {
  const apiClient = useApiClient();
  const [currency] = useDisplayCurrency();
  return useQuery<BudgetVsActualChart>({
    queryKey: [CHARTS_QUERY_KEY, 'budget_vs_actual', currency],
    queryFn: () => chartsApi.fetchBudgetVsActual(apiClient!, currency),
    enabled: !!apiClient,
  });
};

export const useSpendingTrends = () => {
  const apiClient = useApiClient();
  const [currency] = useDisplayCurrency();
  return useQuery<SpendingTrendsChart>({
    queryKey: [CHARTS_QUERY_KEY, 'spending_trends', currency],
    queryFn: () => chartsApi.fetchSpendingTrends(apiClient!, currency),
    enabled: !!apiClient,
  });
};

export const useCategoryBreakdown = () => {
  const apiClient = useApiClient();
  const [currency] = useDisplayCurrency();
  return useQuery<CategoryBreakdownChart>({
    queryKey: [CHARTS_QUERY_KEY, 'category_breakdown', currency],
    queryFn: () => chartsApi.fetchCategoryBreakdown(apiClient!, currency),
    enabled: !!apiClient,
  });
};

export const useMonthlyComparison = () => {
  const apiClient = useApiClient();
  const [currency] = useDisplayCurrency();
  return useQuery<MonthlyComparisonChart>({
    queryKey: [CHARTS_QUERY_KEY, 'monthly_comparison', currency],
    queryFn: () => chartsApi.fetchMonthlyComparison(apiClient!, currency),
    enabled: !!apiClient,
  });
};

export const useSavingsProgress = () => {
  const apiClient = useApiClient();
  const [currency] = useDisplayCurrency();
  return useQuery<SavingsProgressChart>({
    queryKey: [CHARTS_QUERY_KEY, 'savings_progress', currency],
    queryFn: () => chartsApi.fetchSavingsProgress(apiClient!, currency),
    enabled: !!apiClient,
  });
};
