import {
  keepPreviousData,
  QueryClient,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { SYNC_ENABLED } from '../../configs/constants';
import {
  transactionsApi,
  FetchTransactionsParams,
  FetchTransactionSuggestionsParams,
  TRANSACTION_LIST_FILTER_KEYS,
  CreateTransactionParams,
  SyncBalanceParams,
  UpdateTransactionParams,
} from '../../services/api';
import { ExpenseType } from '../../types/common';
import { useApiClient } from '../useShellService';

import { FINANCIAL_PROFILE_QUERY_KEY } from './financialProfileKey';
import { ASSETS_QUERY_KEY } from './useAssets';
import { CHARTS_QUERY_KEY } from './useCharts';
import { DAILY_SPEND_QUERY_KEY } from './useDailySpend';
import { STATS_QUERY_KEY } from './useStats';

export const TRANSACTIONS_QUERY_KEY = 'transactions';

interface UseTransactionsOptions {
  /** Keep showing the previous result while a new filter set is loading. */
  keepPreviousData?: boolean;
}

export const useTransactions = (
  params?: FetchTransactionsParams,
  options?: UseTransactionsOptions
) => {
  const apiClient = useApiClient();

  // Create a clean params object for query key stability
  // Convert dates to ISO strings for consistent serialization
  const cleanParams = params
    ? {
        ...(params.startDate && { startDate: params.startDate.toISOString() }),
        ...(params.endDate && { endDate: params.endDate.toISOString() }),
        ...(params.page !== undefined && { page: params.page }),
        ...(params.pageSize !== undefined && { pageSize: params.pageSize }),
        ...Object.fromEntries(
          TRANSACTION_LIST_FILTER_KEYS.filter(key => params[key]?.length).map(
            key => [key, params[key]]
          )
        ),
        ...(params.search?.trim() && { search: params.search.trim() }),
      }
    : undefined;

  return useQuery({
    queryKey: [TRANSACTIONS_QUERY_KEY, cleanParams],
    queryFn: () => transactionsApi.fetchTransactions(apiClient!, params),
    enabled: !!apiClient,
    placeholderData: options?.keepPreviousData ? keepPreviousData : undefined,
  });
};

/** Everything a saved, changed or deleted transaction can affect. */
export const refreshAfterSave = (queryClient: QueryClient) => {
  [
    TRANSACTIONS_QUERY_KEY,
    STATS_QUERY_KEY,
    CHARTS_QUERY_KEY,
    DAILY_SPEND_QUERY_KEY,
    ASSETS_QUERY_KEY,
    FINANCIAL_PROFILE_QUERY_KEY,
  ].forEach(key => queryClient.invalidateQueries({ queryKey: [key] }));
};

export const useCreateTransaction = () => {
  const apiClient = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateTransactionParams) =>
      transactionsApi.createTransaction(apiClient!, data),
    onSuccess: () => refreshAfterSave(queryClient),
  });
};

export const useSyncBalance = () => {
  const apiClient = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: SyncBalanceParams) =>
      transactionsApi.syncBalance(apiClient!, data),
    // Also when nothing was saved: the balance shown here may be out of date.
    onSuccess: () => refreshAfterSave(queryClient),
  });
};

/**
 * When an asset was last synced. Read from the transaction list (newest first),
 * as assets do not carry it.
 */
export const useLastSyncAt = (assetId: string | undefined) => {
  const apiClient = useApiClient();

  const { data } = useQuery({
    queryKey: [TRANSACTIONS_QUERY_KEY, 'lastSync', assetId],
    queryFn: async () => {
      const { transactions } = await transactionsApi.fetchTransactions(
        apiClient!,
        { type: [ExpenseType.SYNC], source: [assetId!], page: 0, pageSize: 1 }
      );
      return transactions[0]?.createdAt ?? null;
    },
    enabled: SYNC_ENABLED && !!apiClient && !!assetId,
  });
  return data ?? undefined;
};

export const useUpdateTransaction = () => {
  const apiClient = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateTransactionParams) =>
      transactionsApi.updateTransaction(apiClient!, data),
    onSuccess: () => refreshAfterSave(queryClient),
  });
};

export const useTransactionSuggestions = (
  params: FetchTransactionSuggestionsParams
) => {
  const apiClient = useApiClient();

  return useQuery({
    queryKey: [TRANSACTIONS_QUERY_KEY, 'suggestions', params],
    queryFn: () => transactionsApi.fetchSuggestions(apiClient!, params),
    enabled: !!apiClient && params.amount > 0,
  });
};

export const useDeleteTransaction = () => {
  const apiClient = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string | number) =>
      transactionsApi.deleteTransaction(apiClient!, id),
    onSuccess: () => refreshAfterSave(queryClient),
  });
};
