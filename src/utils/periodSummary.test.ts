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
  it('returns empty summary with no expenses', () => {
    expect(computePeriodSummary([])).toEqual({
      spent: 0,
      currency: 'VND',
      fixedShare: null,
      topCategory: null,
    });
  });

  it('ignores income and transfers', () => {
    const r = computePeriodSummary([
      tx({ type: ExpenseType.INCOME, amount: 999 }),
      tx({ type: ExpenseType.TRANSFER, amount: 999 }),
    ]);
    expect(r.spent).toBe(0);
    expect(r.topCategory).toBeNull();
  });

  it('sums spent, fixed share and top category', () => {
    const r = computePeriodSummary([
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
        currency: 'USD',
      }),
    ]);
    expect(r.spent).toBe(500);
    expect(r.fixedShare).toBe(60);
    expect(r.topCategory?.category).toBe('FOOD');
    expect(r.topCategory?.share).toBeCloseTo(80);
    expect(r.currency).toBe('VND');
  });

  it('buckets a missing category as OTHER', () => {
    const r = computePeriodSummary([
      tx({ category: '' as unknown as ExpenseCategory }),
    ]);
    expect(r.topCategory?.category).toBe('OTHER');
  });
});
