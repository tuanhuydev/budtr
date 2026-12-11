import { useQuery } from '@tanstack/react-query';

import { budgetsApi } from '../../services/api';
import { useApiClient } from '../useShellService';

export const BUDGETS_QUERY_KEY = 'budgets';

export const useBudgets = () => {
  const apiClient = useApiClient();

  return useQuery({
    queryKey: [BUDGETS_QUERY_KEY],
    queryFn: () => budgetsApi.fetchBudgets(apiClient!),
    enabled: !!apiClient,
  });
};
