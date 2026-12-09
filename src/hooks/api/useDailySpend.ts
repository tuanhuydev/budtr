import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { statsApi } from '../../services/api';
import type { DailySpendResponse } from '../../types/dailySpend';
import { ApiClient } from '../../types/shell';
import { useShellService } from '../useShellService';

export const DAILY_SPEND_QUERY_KEY = 'dailySpend';

export const useDailySpend = ({ from, to }: { from: string; to: string }) => {
  const apiClient = useShellService<ApiClient>('apiClient');

  return useQuery<DailySpendResponse>({
    queryKey: [DAILY_SPEND_QUERY_KEY, from, to],
    queryFn: () => statsApi.fetchDailySpend(apiClient!, { from, to }),
    enabled: !!apiClient,
    placeholderData: keepPreviousData,
  });
};
