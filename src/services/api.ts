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

export interface UpdateTransactionParams extends CreateTransactionParams {
  id: string | number;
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
  expensable?: boolean;
}

export interface FetchAssetsParams {
  expensable?: boolean;
}

export interface UpdateAssetParams extends CreateAssetParams {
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

    const response = await apiClient.request(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();
    return data;
  },

  createTransaction: async (
    apiClient: ApiClient,
    data: CreateTransactionParams
  ): Promise<Transaction> => {
    const response = await apiClient.request(`${AUTH_URL}/transactions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to create transaction');
    }

    return response.json();
  },

  updateTransaction: async (
    apiClient: ApiClient,
    { id, ...data }: UpdateTransactionParams
  ): Promise<Transaction> => {
    const response = await apiClient.request(`${AUTH_URL}/transactions/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to update transaction');
    }

    return response.json();
  },

  deleteTransaction: async (
    apiClient: ApiClient,
    id: string | number
  ): Promise<void> => {
    const response = await apiClient.request(`${AUTH_URL}/transactions/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new Error('Failed to delete transaction');
    }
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

    const response = await apiClient.request(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch transaction suggestions');
    }

    return response.json();
  },
};

export const budgetsApi = {
  fetchBudgets: async (apiClient: ApiClient): Promise<unknown[]> => {
    const response = await apiClient.request(`${AUTH_URL}/budgets`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch budgets');
    }

    return response.json();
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
    const response = await apiClient.request(`${AUTH_URL}/assets${query}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch assets');
    }

    const data = await response.json();
    if (Array.isArray(data)) {
      return data;
    }
    return data.assets ?? [];
  },

  createAsset: async (
    apiClient: ApiClient,
    data: CreateAssetParams
  ): Promise<Asset> => {
    const response = await apiClient.request(`${AUTH_URL}/assets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to create asset');
    }

    return response.json();
  },

  updateAsset: async (
    apiClient: ApiClient,
    { id, ...data }: UpdateAssetParams
  ): Promise<Asset> => {
    const response = await apiClient.request(`${AUTH_URL}/assets/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to update asset');
    }

    return response.json();
  },

  deleteAsset: async (apiClient: ApiClient, id: string | number) => {
    const response = await apiClient.request(`${AUTH_URL}/assets/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new Error('Failed to delete asset');
    }
  },
};

export const statsApi = {
  fetchStats: async (apiClient: ApiClient): Promise<StatsResponse> => {
    const url = `${AUTH_URL}/transactions/stats`;

    const response = await apiClient.request(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch stats');
    }

    return response.json();
  },

  fetchDailySpend: async (
    apiClient: ApiClient,
    { from, to }: { from: string; to: string }
  ): Promise<DailySpendResponse> => {
    const url = `${AUTH_URL}/stats/daily-spend?from=${from}&to=${to}&tz=${encodeURIComponent(getTzOffset())}`;

    const response = await apiClient.request(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch daily spend');
    }

    return response.json();
  },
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
  name: ChartName
): Promise<T> {
  const tz = getTzOffset();
  const url = `${AUTH_URL}/stats?chart=${name}&tz=${encodeURIComponent(tz)}`;

  const response = await apiClient.request(url, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`Chart fetch failed: ${name} (${response.status})`);
  }

  const json = await response.json();
  const result = json[CHART_RESPONSE_KEY[name]];
  if (result === undefined || result === null) {
    throw new Error(`Chart data missing in response: ${name}`);
  }
  return result as T;
}

export const chartsApi = {
  fetchBudgetVsActual: (apiClient: ApiClient) =>
    fetchChart<BudgetVsActualChart>(apiClient, 'budget_vs_actual'),

  fetchSpendingTrends: (apiClient: ApiClient) =>
    fetchChart<SpendingTrendsChart>(apiClient, 'spending_trends'),

  fetchCategoryBreakdown: (apiClient: ApiClient) =>
    fetchChart<CategoryBreakdownChart>(apiClient, 'category_breakdown'),

  fetchMonthlyComparison: (apiClient: ApiClient) =>
    fetchChart<MonthlyComparisonChart>(apiClient, 'monthly_comparison'),

  fetchSavingsProgress: (apiClient: ApiClient) =>
    fetchChart<SavingsProgressChart>(apiClient, 'savings_progress'),
};

async function requestProfile<T>(
  apiClient: ApiClient,
  path: string,
  init: RequestInit = { method: 'GET' }
): Promise<T> {
  const response = await apiClient.request(
    `${AUTH_URL}/financial-profile${path}`,
    { ...init, headers: { 'Content-Type': 'application/json' } }
  );
  if (!response.ok) {
    throw new Error(`Financial profile request failed (${response.status})`);
  }
  return response.json();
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
