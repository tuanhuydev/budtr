import { describe, expect, it } from 'vitest';

import { ExpenseBehavior, ExpenseCategory, ExpenseType } from '@/types/common';

import { computePeriodSummary } from './periodSummary';

const tx = (
  over: Partial<Parameters<typeof computePeriodSummary>[0][number]>
) => ({
  type: ExpenseType.EXPENSE,
  amount: 100,
  currency: 'VND',
  behavior: ExpenseBehavior.FIXED,
  category: ExpenseCategory.OTHER,
  ...over,
});

describe('computePeriodSummary', () => {
  it('returns an empty summary with no expenses', () => {
    expect(computePeriodSummary([])).toEqual({ byCurrency: [] });
  });

  it('ignores income, transfers and syncs', () => {
    const r = computePeriodSummary([
      tx({ type: ExpenseType.INCOME, amount: 999 }),
      tx({ type: ExpenseType.TRANSFER, amount: 999 }),
      tx({ type: ExpenseType.SYNC, amount: 999 }),
    ]);
    expect(r.byCurrency).toEqual([]);
  });

  it('sums spent, fixed share and top category', () => {
    const [vnd] = computePeriodSummary([
      tx({ amount: 300, category: 'FOOD' as ExpenseCategory }),
      tx({
        amount: 100,
        category: 'FOOD' as ExpenseCategory,
        behavior: ExpenseBehavior.VARIABLE,
      }),
      tx({
        amount: 100,
        category: 'RENT' as ExpenseCategory,
        behavior: ExpenseBehavior.VARIABLE,
      }),
    ]).byCurrency;
    expect(vnd.currency).toBe('VND');
    expect(vnd.spent).toBe(500);
    expect(vnd.fixedShare).toBe(60);
    expect(vnd.topCategory.category).toBe('FOOD');
    expect(vnd.topCategory.share).toBeCloseTo(80);
  });

  it('keeps currencies apart instead of adding them', () => {
    const { byCurrency } = computePeriodSummary([
      tx({ amount: 500000, category: 'FOOD' as ExpenseCategory }),
      tx({
        amount: 10.1,
        currency: 'USD',
        category: 'RENT' as ExpenseCategory,
        behavior: ExpenseBehavior.VARIABLE,
      }),
      tx({
        amount: 20.2,
        currency: 'USD',
        category: 'RENT' as ExpenseCategory,
        behavior: ExpenseBehavior.VARIABLE,
      }),
    ]);
    expect(byCurrency.map(c => c.currency)).toEqual(['VND', 'USD']);
    expect(byCurrency[0].spent).toBe(500000);
    expect(byCurrency[0].fixedShare).toBe(100);
    expect(byCurrency[1].spentMinor).toBe(3030);
    expect(byCurrency[1].spent).toBe(30.3);
    expect(byCurrency[1].fixedShare).toBe(0);
    expect(byCurrency[1].topCategory).toEqual({ category: 'RENT', share: 100 });
  });

  it('sums cents exactly (0.1 + 0.2)', () => {
    const [usd] = computePeriodSummary([
      tx({ amount: 0.1, currency: 'USD' }),
      tx({ amount: 0.2, currency: 'USD' }),
    ]).byCurrency;
    expect(usd.spent).toBe(0.3);
  });

  it('uses the fallback currency for a record without one', () => {
    const { byCurrency } = computePeriodSummary([tx({ currency: '' })], 'EUR');
    expect(byCurrency[0].currency).toBe('EUR');
  });

  it('buckets a missing category as OTHER', () => {
    const [r] = computePeriodSummary([
      tx({ category: '' as unknown as ExpenseCategory }),
    ]).byCurrency;
    expect(r.topCategory.category).toBe('OTHER');
  });
});
