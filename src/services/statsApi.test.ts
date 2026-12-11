import { describe, expect, it, vi } from 'vitest';

import type { ApiClient } from '../types/shell';

import {
  buildChartUrl,
  buildDailySpendUrl,
  buildStatsUrl,
  chartsApi,
  statsApi,
} from './api';

vi.mock('../configs/constants', () => ({ AUTH_URL: 'http://api' }));

const okClient = (body: unknown) =>
  ({
    request: vi
      .fn()
      .mockResolvedValue({ ok: true, status: 200, json: async () => body }),
  }) as unknown as ApiClient & { request: ReturnType<typeof vi.fn> };

describe('stats url building', () => {
  it('adds currency to /transactions/stats', () => {
    expect(buildStatsUrl('USD')).toBe(
      'http://api/transactions/stats?currency=USD'
    );
  });

  it('omits currency when absent', () => {
    expect(buildStatsUrl()).toBe('http://api/transactions/stats');
  });

  it('upper-cases the code', () => {
    expect(buildStatsUrl('vnd')).toBe(
      'http://api/transactions/stats?currency=VND'
    );
  });

  it('adds currency to daily-spend after tz', () => {
    expect(
      buildDailySpendUrl(
        { from: '2026-01-01', to: '2026-01-31' },
        '+07:00',
        'EUR'
      )
    ).toBe(
      'http://api/stats/daily-spend?from=2026-01-01&to=2026-01-31&tz=%2B07%3A00&currency=EUR'
    );
  });

  it('omits currency from daily-spend when absent', () => {
    expect(
      buildDailySpendUrl({ from: '2026-01-01', to: '2026-01-31' }, '+07:00')
    ).not.toContain('currency');
  });

  it('adds currency to chart urls', () => {
    expect(buildChartUrl('budget_vs_actual', '+00:00', 'JPY')).toBe(
      'http://api/stats?chart=budget_vs_actual&tz=%2B00%3A00&currency=JPY'
    );
    expect(buildChartUrl('budget_vs_actual', '+00:00')).not.toContain(
      'currency'
    );
  });
});

describe('stats api requests', () => {
  it('fetchStats sends currency', async () => {
    const client = okClient({});
    await statsApi.fetchStats(client, 'GBP');
    expect(client.request.mock.calls[0][0]).toBe(
      'http://api/transactions/stats?currency=GBP'
    );
  });

  it('fetchDailySpend sends currency', async () => {
    const client = okClient({});
    await statsApi.fetchDailySpend(
      client,
      { from: '2026-01-01', to: '2026-01-02' },
      'USD'
    );
    expect(client.request.mock.calls[0][0]).toMatch(
      /\/stats\/daily-spend\?from=2026-01-01&to=2026-01-02&tz=.*&currency=USD$/
    );
  });

  it.each([
    ['fetchBudgetVsActual', 'budget_vs_actual', 'budgetVsActual'],
    ['fetchSpendingTrends', 'spending_trends', 'spendingTrends'],
    ['fetchCategoryBreakdown', 'category_breakdown', 'categoryBreakdown'],
    ['fetchMonthlyComparison', 'monthly_comparison', 'monthlyComparison'],
    ['fetchSavingsProgress', 'savings_progress', 'savingsProgress'],
  ] as const)('%s sends currency', async (fn, chart, key) => {
    const client = okClient({ [key]: { ok: true } });
    await chartsApi[fn](client, 'KWD');
    const url = client.request.mock.calls[0][0] as string;
    expect(url).toContain(`chart=${chart}`);
    expect(url.endsWith('&currency=KWD')).toBe(true);
  });
});
