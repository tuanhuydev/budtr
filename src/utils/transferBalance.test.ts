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
    expect(check(1000, 999)).toEqual({
      available: 1000,
      exceeds: false,
      beforeSync: false,
    });
  });

  it('allows the full balance', () => {
    expect(check(1000, 1000).exceeds).toBe(false);
    expect(check(0.1 + 0.2, 0.3, undefined, 'USD').exceeds).toBe(false);
  });

  it('blocks an amount above the balance', () => {
    expect(check(1000, 1001)).toEqual({
      available: 1000,
      exceeds: true,
      beforeSync: false,
    });
    expect(check(10, 10.01, undefined, 'USD').exceeds).toBe(true);
    expect(check(0, 1).exceeds).toBe(true);
  });

  it('counts the original amount when editing with the same source', () => {
    expect(check(200, 1000, saved(800))).toEqual({
      available: 1000,
      exceeds: false,
      beforeSync: false,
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
      beforeSync: false,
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

describe('checkTransferBalance around a sync', () => {
  const lastSyncAt = new Date(2026, 5, 10, 9).toISOString();
  const run = (
    amount: number,
    day: string,
    original?: Parameters<typeof checkTransferBalance>[0]['original']
  ) =>
    checkTransferBalance({
      source: cash(100),
      currency: 'VND',
      amount,
      day,
      lastSyncAt,
      original,
    });

  it('skips the block on a day before the last sync', () => {
    expect(run(500, '2026-06-09')).toMatchObject({
      exceeds: false,
      beforeSync: true,
    });
  });

  it('keeps the block on the day of the sync and after', () => {
    expect(run(500, '2026-06-10').exceeds).toBe(true);
    expect(run(500, '2026-06-11').exceeds).toBe(true);
  });

  it('does not count an original from before the sync', () => {
    const original = {
      ...saved(500),
      createdAt: new Date(2026, 5, 8, 12).toISOString(),
    };
    expect(run(500, '2026-06-11', original)).toMatchObject({
      available: 100,
      exceeds: true,
    });
  });
});
