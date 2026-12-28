import { describe, expect, it } from 'vitest';

import { Asset, AssetType } from '@/types/asset';
import { ExpenseType } from '@/types/common';

import { checkTransferBalance } from './transferBalance';

const cash = (currentBalance: number): Asset => ({
  id: 'cash',
  name: 'Cash',
  type: AssetType.CASH,
  currentBalance,
  currency: 'VND',
});

const check = (
  balance: number,
  amount: number,
  original?: Parameters<typeof checkTransferBalance>[0]['original'],
  currency = 'VND'
) =>
  checkTransferBalance({ source: cash(balance), currency, amount, original });

const saved = (amount: number, source = 'cash', target = 'bank') => ({
  type: ExpenseType.TRANSFER,
  amount,
  source,
  target,
});

describe('checkTransferBalance', () => {
  it('allows an amount below the balance', () => {
    expect(check(1000, 999)).toEqual({ available: 1000, exceeds: false });
  });

  it('allows the full balance', () => {
    expect(check(1000, 1000).exceeds).toBe(false);
    expect(check(0.1 + 0.2, 0.3, undefined, 'USD').exceeds).toBe(false);
  });

  it('blocks an amount above the balance', () => {
    expect(check(1000, 1001)).toEqual({ available: 1000, exceeds: true });
    expect(check(10, 10.01, undefined, 'USD').exceeds).toBe(true);
    expect(check(0, 1).exceeds).toBe(true);
  });

  it('counts the original amount when editing with the same source', () => {
    expect(check(200, 1000, saved(800))).toEqual({
      available: 1000,
      exceeds: false,
    });
    expect(check(200, 1001, saved(800)).exceeds).toBe(true);
  });

  it('does not count it when the source changed', () => {
    expect(check(200, 201, saved(800, 'gold')).exceeds).toBe(true);
  });

  it('takes back what the original gave when the direction is swapped', () => {
    expect(check(1000, 300, saved(800, 'bank', 'cash'))).toEqual({
      available: 200,
      exceeds: true,
    });
  });

  it('reverses an expense or income that becomes a transfer', () => {
    const tx = { amount: 100, source: 'cash' };
    expect(
      check(500, 600, { ...tx, type: ExpenseType.EXPENSE }).available
    ).toBe(600);
    expect(check(500, 400, { ...tx, type: ExpenseType.INCOME }).available).toBe(
      400
    );
  });

  it('keeps a transfer editable after its source was overdrawn', () => {
    expect(check(-500, 800, saved(800)).exceeds).toBe(false);
    expect(check(-500, 801, saved(800)).exceeds).toBe(true);
  });
});
