import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { PROFILE_CURRENCY } from '@/features/financial-profile/utils/format';

import { chartsApi, financialProfileApi } from '../../services/api';
import type { FinancialProfileData } from '../../types/financialProfile';
import type { ApiClient } from '../../types/shell';
import { useApiClient } from '../useShellService';

import { FINANCIAL_PROFILE_QUERY_KEY } from './financialProfileKey';

const useProfileQuery = <T>(
  part: string,
  fetcher: (apiClient: ApiClient) => Promise<T>
) => {
  const apiClient = useApiClient();

  return useQuery({
    queryKey: [FINANCIAL_PROFILE_QUERY_KEY, part],
    queryFn: () => fetcher(apiClient!),
    enabled: !!apiClient,
  });
};

export const useFinancialProfile = () =>
  useProfileQuery('profile', financialProfileApi.fetch);

export const useProfileSuggestions = () =>
  useProfileQuery('suggestions', financialProfileApi.fetchSuggestions);

export const useProfileHealth = () =>
  useProfileQuery('health', financialProfileApi.fetchHealth);

export const useProfileAnalysis = () =>
  useProfileQuery('analysis', financialProfileApi.fetchAnalysis);

/**
 * Spending by category this month, in the profile's own currency rather than
 * the display one. `month` only keys the cache; the API picks the month.
 */
export const useProfileMonthSpend = (month: string) =>
  useProfileQuery(`monthSpend:${month}`, apiClient =>
    chartsApi.fetchCategoryBreakdown(apiClient, PROFILE_CURRENCY)
  );

export const useSaveFinancialProfile = () => {
  const apiClient = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: FinancialProfileData) =>
      financialProfileApi.save(apiClient!, data),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: [FINANCIAL_PROFILE_QUERY_KEY],
      }),
  });
};
