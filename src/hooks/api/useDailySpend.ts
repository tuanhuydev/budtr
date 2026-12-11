import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { statsApi } from '../../services/api';
import type { DailySpendResponse } from '../../types/dailySpend';
import { useDisplayCurrency } from '../useDisplayCurrency';
import { useApiClient } from '../useShellService';

export const DAILY_SPEND_QUERY_KEY = 'dailySpend';

export const useDailySpend = ({ from, to }: { from: string; to: string }) => {
  const apiClient = useApiClient();
  const [currency] = useDisplayCurrency();

  return useQuery<DailySpendResponse>({
    queryKey: [DAILY_SPEND_QUERY_KEY, from, to, currency],
    queryFn: () => statsApi.fetchDailySpend(apiClient!, { from, to }, currency),
    enabled: !!apiClient,
    placeholderData: keepPreviousData,
  });
};
