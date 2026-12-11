import { describe, expect, it } from 'vitest';

import { Asset, AssetType } from '@/types/asset';
import type { FinancialProfile } from '@/types/financialProfile';

import {
  formatShare,
  summarizeAssets,
  toggleFundId,
  withFundIds,
} from './netWorth';

const asset = (id: string, type: AssetType, currentBalance: number): Asset => ({
  id,
  name: id,
  type,
  currentBalance,
});

describe('summarizeAssets', () => {
  it('totals balances and groups them by type, largest first', () => {
    const [vnd] = summarizeAssets([
      asset('a', AssetType.CASH, 100),
      asset('b', AssetType.INVESTMENT, 600),
      asset('c', AssetType.CASH, 300),
    ]);
    expect(vnd.currency).toBe('VND');
    expect(vnd.total).toBe(1000);
    expect(vnd.shares).toEqual([
      { type: AssetType.INVESTMENT, balance: 600, share: 0.6 },
      { type: AssetType.CASH, balance: 400, share: 0.4 },
    ]);
  });

  it('counts a negative type as a 0 share of what is owned', () => {
    const [vnd] = summarizeAssets([
      asset('a', AssetType.CASH, 1000),
      asset('b', AssetType.BANK, -200),
    ]);
    expect(vnd.total).toBe(800);
    expect(vnd.shares.map(s => s.share)).toEqual([1, 0]);
  });

  it('gives zero shares when there is nothing', () => {
    expect(summarizeAssets([])).toEqual([]);
    expect(
      summarizeAssets([asset('a', AssetType.BANK, 0)])[0].shares[0].share
    ).toBe(0);
  });

  it('keeps currencies apart and adds cents exactly', () => {
    const [vnd, usd] = summarizeAssets([
      { ...asset('a', AssetType.CASH, 0.1), currency: 'USD' },
      { ...asset('b', AssetType.BANK, 0.2), currency: 'USD' },
      { ...asset('c', AssetType.CASH, 5_000_000), currency: 'VND' },
    ]);
    expect(vnd).toMatchObject({ currency: 'VND', totalMinor: 5_000_000 });
    expect(usd).toMatchObject({ currency: 'USD', totalMinor: 30, total: 0.3 });
    expect(usd.shares.reduce((s, x) => s + x.share, 0)).toBeCloseTo(1);
  });
});

describe('formatShare', () => {
  it('never shows a negative or a misleading 0.0%', () => {
    expect(formatShare(0)).toBe('0%');
    expect(formatShare(-0.00001)).toBe('0%');
    expect(formatShare(0.0003)).toBe('<0.1%');
    expect(formatShare(0.1234)).toBe('12.3%');
  });
});

describe('toggleFundId', () => {
  it('returns the same array when nothing changes', () => {
    const ids = ['a'];
    expect(toggleFundId(ids, 'a', true)).toBe(ids);
    expect(toggleFundId(null, 'a', false)).toBeNull();
  });

  it('adds and removes ids', () => {
    expect(toggleFundId(null, 'a', true)).toEqual(['a']);
    expect(toggleFundId(['a', 'b'], 'a', false)).toEqual(['b']);
  });
});

describe('withFundIds', () => {
  it('drops server fields and replaces only the fund ids', () => {
    const profile = {
      id: 'p',
      updatedAt: '2026-01-01',
      incomes: [],
      expectation: { targetAnnualSpend: null, withdrawalRate: 0.04 },
      debts: null,
      plannedSpending: [],
      foundation: { emergencyFundAssetIds: null, hasHealthInsurance: true },
      assumptions: { highInterestThreshold: 0.12 },
    } satisfies FinancialProfile;
    const data = withFundIds(profile, ['a']);
    expect(data).not.toHaveProperty('id');
    expect(data).not.toHaveProperty('updatedAt');
    expect(data.foundation).toEqual({
      emergencyFundAssetIds: ['a'],
      hasHealthInsurance: true,
    });
  });
});
