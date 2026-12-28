import { AUTH_URL } from '../configs/constants';
import type { Asset } from '../types/asset';
import type {
  BudgetVsActualChart,
  CategoryBreakdownChart,
  ChartName,
  MonthlyComparisonChart,
  SavingsProgressChart,
  SpendingTrendsChart,
} from '../types/charts';
import { ExpenseBehavior } from '../types/common';
import type { DailySpendResponse } from '../types/dailySpend';
import type {
  FinancialProfile,
  FinancialProfileData,
  ProfileAnalysis,
  ProfileHealth,
  ProfileSuggestions,
} from '../types/financialProfile';
import type { ApiClient } from '../types/shell';
import type { Transaction } from '../types/transaction';

import { ApiError, requestJson, requestOk } from './request';

export { ApiError, requestJson };

// Stats API types
export type TransactionByCategory = {
  key: string;
  amount: number;
  count: number;
};

export type TransactionByDay = {
  day: string;
  amount: number;
  count: number;
};

export type WeeklyComparisonItem = {
  label: string;
  [key: string]: string | number;
};

export type StatsResponse = {
  weeklyComparison: WeeklyComparisonItem[];
  weeklyTransactions: TransactionByCategory[];
  currentWeek: TransactionByDay[];
  topTransactions: Transaction[];
};

export interface FetchTransactionsParams {
  startDate?: Date | null;
  endDate?: Date | null;
  page?: number;
  pageSize?: number;
  /** Multiple values are OR-ed by the backend. */
  type?: string[];
  category?: string[];
  behavior?: string[];
  source?: string[];
  excludeType?: string[];
  excludeCategory?: string[];
  excludeBehavior?: string[];
  excludeSource?: string[];
  /** Free text, matched against the description. */
  search?: string;
}

export const TRANSACTION_LIST_FILTER_KEYS = [
  'type',
  'category',
  'behavior',
  'source',
  'excludeType',
  'excludeCategory',
  'excludeBehavior',
  'excludeSource',
] as const;

export interface FetchTransactionsResponse {
  transactions: Transaction[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface CreateTransactionParams {
  type: string;
  category: string;
  amount: number;
  currency: string;
  behavior?: ExpenseBehavior;
  source?: string;
  target?: string;
  description?: string;
  createdAt?: string;
}

/** The API patches only the fields it is given. */
export interface UpdateTransactionParams
  extends Partial<CreateTransactionParams> {
  id: string | number;
}

export interface SyncBalanceParams {
  assetId: string;
  /** The real balance; 0 is allowed. */
  balance: number;
  description?: string;
}

export type TransactionComboSuggestion = {
  category: string;
  behavior: string;
  description?: string;
  count: number;
  lastUsedAt: string;
};

export interface FetchTransactionSuggestionsParams {
  amount: number;
  type?: string;
  limit?: number;
}

export interface CreateAssetParams {
  name: string;
  type: string;
  currentBalance: number;
  currency?: string;
  expensable?: boolean;
}

export interface FetchAssetsParams {
  expensable?: boolean;
}

/** The API patches only the fields it is given. */
export interface UpdateAssetParams extends Partial<CreateAssetParams> {
  id: string | number;
}

export const transactionsApi = {
  fetchTransactions: async (
    apiClient: ApiClient,
    params?: FetchTransactionsParams
  ): Promise<FetchTransactionsResponse> => {
    const urlParams = new URLSearchParams();
    if (params?.startDate) {
      urlParams.append('startDate', params.startDate.toISOString());
    }
    if (params?.endDate) {
      urlParams.append('endDate', params.endDate.toISOString());
    }
    if (params?.page !== undefined) {
      // DataGrid uses 0-based pages, backend expects 1-based
      urlParams.append('page', (params.page + 1).toString());
    }
    if (params?.pageSize !== undefined) {
      urlParams.append('pageSize', params.pageSize.toString());
    }
    TRANSACTION_LIST_FILTER_KEYS.forEach(key => {
      const values = params?.[key];
      if (values?.length) {
        // Backend accepts comma-separated values (OR semantics).
        urlParams.append(key, values.join(','));
      }
    });
    if (params?.search?.trim()) {
      urlParams.append('search', params.search.trim());
    }

    const url = `${AUTH_URL}/transactions${
      urlParams.toString() ? `?${urlParams.toString()}` : ''
    }`;

    return requestJson<FetchTransactionsResponse>(
      apiClient,
      url,
      { method: 'GET' },
      'Failed to fetch transactions'
    );
  },

  createTransaction: async (
    apiClient: ApiClient,
    data: CreateTransactionParams
  ): Promise<Transaction> => {
    return requestJson(
      apiClient,
      `${AUTH_URL}/transactions`,
      { method: 'POST', body: JSON.stringify(data) },
      'Failed to create transaction'
    );
  },

  /**
   * Resolves to the saved sync, or `null` when the balance was already up to
   * date and nothing was saved. The response shape is not settled in the API
   * yet: a transaction (bare or as `{ transaction }`) means saved, any other
   * 2xx body means up to date. This is the only place that knows it.
   */
  syncBalance: async (
    apiClient: ApiClient,
    data: SyncBalanceParams
  ): Promise<Transaction | null> => {
    const response = await requestOk(
      apiClient,
      `${AUTH_URL}/transactions/sync`,
      { method: 'POST', body: JSON.stringify(data) },
      'Failed to sync balance'
    );
    const text = await response.text();
    const body = text ? JSON.parse(text) : null;
    const saved = body?.transaction ?? body;
    return saved?.id ? saved : null;
  },

  updateTransaction: async (
    apiClient: ApiClient,
    { id, ...data }: UpdateTransactionParams
  ): Promise<Transaction> => {
    return requestJson(
      apiClient,
      `${AUTH_URL}/transactions/${id}`,
      { method: 'PATCH', body: JSON.stringify(data) },
      'Failed to update transaction'
    );
  },

  deleteTransaction: async (
    apiClient: ApiClient,
    id: string | number
  ): Promise<void> => {
    await requestOk(
      apiClient,
      `${AUTH_URL}/transactions/${id}`,
      { method: 'DELETE' },
      'Failed to delete transaction'
    );
  },

  fetchSuggestions: async (
    apiClient: ApiClient,
    params: FetchTransactionSuggestionsParams
  ): Promise<TransactionComboSuggestion[]> => {
    const urlParams = new URLSearchParams();
    urlParams.append('amount', params.amount.toString());
    if (params.type) {
      urlParams.append('type', params.type);
    }
    if (params.limit !== undefined) {
      urlParams.append('limit', params.limit.toString());
    }

    const url = `${AUTH_URL}/transactions/suggestions${
      urlParams.toString() ? `?${urlParams.toString()}` : ''
    }`;

    return requestJson(
      apiClient,
      url,
      { method: 'GET' },
      'Failed to fetch transaction suggestions'
    );
  },
};

export const budgetsApi = {
  fetchBudgets: async (apiClient: ApiClient): Promise<unknown[]> => {
    return requestJson(
      apiClient,
      `${AUTH_URL}/budgets`,
      { method: 'GET' },
      'Failed to fetch budgets'
    );
  },
};

export const assetsApi = {
  fetchAssets: async (
    apiClient: ApiClient,
    params?: FetchAssetsParams
  ): Promise<Asset[]> => {
    const query =
      params?.expensable === undefined
        ? ''
        : `?expensable=${params.expensable}`;
    const data = await requestJson<Asset[] | { assets?: Asset[] }>(
      apiClient,
      `${AUTH_URL}/assets${query}`,
      { method: 'GET' },
      'Failed to fetch assets'
    );
    if (Array.isArray(data)) {
      return data;
    }
    return data.assets ?? [];
  },

  createAsset: async (
    apiClient: ApiClient,
    data: CreateAssetParams
  ): Promise<Asset> => {
    return requestJson(
      apiClient,
      `${AUTH_URL}/assets`,
      { method: 'POST', body: JSON.stringify(data) },
      'Failed to create asset'
    );
  },

  updateAsset: async (
    apiClient: ApiClient,
    { id, ...data }: UpdateAssetParams
  ): Promise<Asset> => {
    return requestJson(
      apiClient,
      `${AUTH_URL}/assets/${id}`,
      { method: 'PATCH', body: JSON.stringify(data) },
      'Failed to update asset'
    );
  },

  deleteAsset: async (apiClient: ApiClient, id: string | number) => {
    await requestOk(
      apiClient,
      `${AUTH_URL}/assets/${id}`,
      { method: 'DELETE' },
      'Failed to delete asset'
    );
  },
};

/** Appends `currency` (upper-cased ISO code) to a query string when given. */
const currencyParam = (currency?: string): string =>
  currency ? `&currency=${encodeURIComponent(currency.toUpperCase())}` : '';

export const buildStatsUrl = (currency?: string): string =>
  `${AUTH_URL}/transactions/stats${currency ? `?currency=${encodeURIComponent(currency.toUpperCase())}` : ''}`;

export const buildDailySpendUrl = (
  { from, to }: { from: string; to: string },
  tz: string,
  currency?: string
): string =>
  `${AUTH_URL}/stats/daily-spend?from=${from}&to=${to}&tz=${encodeURIComponent(tz)}${currencyParam(currency)}`;

export const buildChartUrl = (
  name: ChartName,
  tz: string,
  currency?: string
): string =>
  `${AUTH_URL}/stats?chart=${name}&tz=${encodeURIComponent(tz)}${currencyParam(currency)}`;

export const statsApi = {
  fetchStats: async (
    apiClient: ApiClient,
    currency?: string
  ): Promise<StatsResponse> =>
    requestJson(
      apiClient,
      buildStatsUrl(currency),
      { method: 'GET' },
      'Failed to fetch stats'
    ),

  fetchDailySpend: async (
    apiClient: ApiClient,
    { from, to }: { from: string; to: string },
    currency?: string
  ): Promise<DailySpendResponse> =>
    requestJson(
      apiClient,
      buildDailySpendUrl({ from, to }, getTzOffset(), currency),
      { method: 'GET' },
      'Failed to fetch daily spend'
    ),
};

function getTzOffset(): string {
  const offset = -new Date().getTimezoneOffset();
  const sign = offset >= 0 ? '+' : '-';
  const abs = Math.abs(offset);
  const hh = String(Math.floor(abs / 60)).padStart(2, '0');
  const mm = String(abs % 60).padStart(2, '0');
  return `${sign}${hh}:${mm}`;
}

// mfex-api's GET /stats response keys are camelCase; ChartName stays
// snake_case since it also doubles as the `?chart=` query param value.
const CHART_RESPONSE_KEY: Record<ChartName, string> = {
  budget_vs_actual: 'budgetVsActual',
  spending_trends: 'spendingTrends',
  category_breakdown: 'categoryBreakdown',
  monthly_comparison: 'monthlyComparison',
  savings_progress: 'savingsProgress',
};

async function fetchChart<T>(
  apiClient: ApiClient,
  name: ChartName,
  currency?: string
): Promise<T> {
  const url = buildChartUrl(name, getTzOffset(), currency);

  const json = await requestJson<Record<string, unknown>>(
    apiClient,
    url,
    { method: 'GET' },
    `Chart fetch failed: ${name}`
  );
  const result = json[CHART_RESPONSE_KEY[name]];
  if (result === undefined || result === null) {
    throw new Error(`Chart data missing in response: ${name}`);
  }
  return result as T;
}

export const chartsApi = {
  fetchBudgetVsActual: (apiClient: ApiClient, currency?: string) =>
    fetchChart<BudgetVsActualChart>(apiClient, 'budget_vs_actual', currency),

  fetchSpendingTrends: (apiClient: ApiClient, currency?: string) =>
    fetchChart<SpendingTrendsChart>(apiClient, 'spending_trends', currency),

  fetchCategoryBreakdown: (apiClient: ApiClient, currency?: string) =>
    fetchChart<CategoryBreakdownChart>(
      apiClient,
      'category_breakdown',
      currency
    ),

  fetchMonthlyComparison: (apiClient: ApiClient, currency?: string) =>
    fetchChart<MonthlyComparisonChart>(
      apiClient,
      'monthly_comparison',
      currency
    ),

  fetchSavingsProgress: (apiClient: ApiClient, currency?: string) =>
    fetchChart<SavingsProgressChart>(apiClient, 'savings_progress', currency),
};

async function requestProfile<T>(
  apiClient: ApiClient,
  path: string,
  init: RequestInit = { method: 'GET' }
): Promise<T> {
  return requestJson<T>(
    apiClient,
    `${AUTH_URL}/financial-profile${path}`,
    init,
    'Financial profile request failed'
  );
}

const tzQuery = () => `?tz=${encodeURIComponent(getTzOffset())}`;

export const financialProfileApi = {
  fetch: (apiClient: ApiClient) =>
    requestProfile<{ profile: FinancialProfile | null }>(apiClient, ''),

  save: (apiClient: ApiClient, data: FinancialProfileData) =>
    requestProfile<{ profile: FinancialProfile }>(apiClient, '', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  fetchSuggestions: (apiClient: ApiClient) =>
    requestProfile<ProfileSuggestions>(apiClient, `/suggestions${tzQuery()}`),

  fetchHealth: (apiClient: ApiClient) =>
    requestProfile<ProfileHealth>(apiClient, `/health${tzQuery()}`),

  fetchAnalysis: (apiClient: ApiClient) =>
    requestProfile<ProfileAnalysis>(apiClient, `/analysis${tzQuery()}`),
};
