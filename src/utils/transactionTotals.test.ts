import { describe, expect, it } from 'vitest';

import { ExpenseType } from '@/types/common';

import { summarizeByCurrency } from './transactionTotals';

const tx = (
  type: ExpenseType,
  amount: number,
  currency: string,
  category = 'FOOD'
) =>
  ({ type, amount, currency, category }) as Parameters<
    typeof summarizeByCurrency
  >[0][number];

describe('summarizeByCurrency', () => {
  it('skips transfers and syncs', () => {
    expect(
      summarizeByCurrency([
        tx(ExpenseType.TRANSFER, 500, 'VND', 'NONE'),
        tx(ExpenseType.SYNC, 700, 'VND', 'NONE'),
      ])
    ).toEqual([]);
    const [vnd] = summarizeByCurrency([
      tx(ExpenseType.EXPENSE, 100, 'VND'),
      tx(ExpenseType.SYNC, 700, 'VND', 'NONE'),
    ]);
    expect(vnd).toMatchObject({ incomeMinor: 0, expenseMinor: 100 });
  });

  it('groups per currency and never adds them together', () => {
    const [vnd, usd] = summarizeByCurrency([
      tx(ExpenseType.INCOME, 20_000_000, 'VND'),
      tx(ExpenseType.EXPENSE, 5_000_000, 'VND'),
      tx(ExpenseType.INCOME, 100, 'USD'),
      tx(ExpenseType.EXPENSE, 0.1, 'USD'),
      tx(ExpenseType.EXPENSE, 0.2, 'USD', 'RENT'),
    ]);
    expect(vnd).toMatchObject({
      currency: 'VND',
      incomeMinor: 20_000_000,
      expenseMinor: 5_000_000,
      netMinor: 15_000_000,
    });
    expect(usd).toMatchObject({
      currency: 'USD',
      incomeMinor: 10000,
      expenseMinor: 30,
      netMinor: 9970,
    });
    expect(usd.categories).toEqual([
      { category: 'RENT', minor: 20, amount: 0.2 },
      { category: 'FOOD', minor: 10, amount: 0.1 },
    ]);
  });

  it('skips transfers and handles a single currency', () => {
    const r = summarizeByCurrency([
      tx(ExpenseType.TRANSFER, 999, 'VND'),
      tx(ExpenseType.EXPENSE, 10, 'VND'),
    ]);
    expect(r).toHaveLength(1);
    expect(r[0].expenseMinor).toBe(10);
  });

  it('is empty without transactions', () => {
    expect(summarizeByCurrency([])).toEqual([]);
  });
});
