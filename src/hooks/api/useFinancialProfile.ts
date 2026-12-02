import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { financialProfileApi } from '../../services/api';
import type { FinancialProfileData } from '../../types/financialProfile';
import type { ApiClient } from '../../types/shell';
import { useShellService } from '../useShellService';

import { FINANCIAL_PROFILE_QUERY_KEY } from './financialProfileKey';

const useProfileQuery = <T>(
  part: string,
  fetcher: (apiClient: ApiClient) => Promise<T>
) => {
  const apiClient = useShellService<ApiClient>('apiClient');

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

export const useSaveFinancialProfile = () => {
  const apiClient = useShellService<ApiClient>('apiClient');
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
