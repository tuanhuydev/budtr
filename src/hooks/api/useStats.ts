import { useQuery } from '@tanstack/react-query';

import {
  statsApi,
  StatsResponse,
  TransactionByCategory,
  TransactionByDay,
  WeeklyComparisonItem,
} from '../../services/api';
import { useDisplayCurrency } from '../useDisplayCurrency';
import { useApiClient } from '../useShellService';

export const STATS_QUERY_KEY = 'stats';

export type { TransactionByCategory, TransactionByDay, WeeklyComparisonItem };

export type Stats = StatsResponse;

export const useStats = () => {
  const apiClient = useApiClient();
  const [currency] = useDisplayCurrency();

  return useQuery<Stats>({
    queryKey: [STATS_QUERY_KEY, currency],
    queryFn: () => statsApi.fetchStats(apiClient!, currency),
    enabled: !!apiClient,
  });
};
