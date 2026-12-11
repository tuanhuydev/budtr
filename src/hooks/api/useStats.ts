import { useQuery } from '@tanstack/react-query';

import {
  statsApi,
  StatsResponse,
  TransactionByCategory,
  TransactionByDay,
  WeeklyComparisonItem,
} from '../../services/api';
import { useApiClient } from '../useShellService';

export const STATS_QUERY_KEY = 'stats';

export type { TransactionByCategory, TransactionByDay, WeeklyComparisonItem };

export type Stats = StatsResponse;

export const useStats = () => {
  const apiClient = useApiClient();

  return useQuery<Stats>({
    queryKey: [STATS_QUERY_KEY],
    queryFn: () => statsApi.fetchStats(apiClient!),
    enabled: !!apiClient,
  });
};
