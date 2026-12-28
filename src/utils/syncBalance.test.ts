import { describe, expect, it } from 'vitest';

import { ExpenseType } from '@/types/common';

import { balanceDifference, displayAmount } from './syncBalance';

describe('balanceDifference', () => {
  it('is signed and exact in the currency', () => {
    expect(balanceDifference(1000, 1200, 'VND')).toBe(200);
    expect(balanceDifference(1000, 0, 'VND')).toBe(-1000);
    expect(balanceDifference(0.1, 0.3, 'USD')).toBe(0.2);
    expect(balanceDifference(5, 5, 'USD')).toBe(0);
  });
});

describe('displayAmount', () => {
  it('signs a sync by its balances', () => {
    const sync = { type: ExpenseType.SYNC, amount: 300 };
    expect(
      displayAmount({ ...sync, balanceBefore: 500, balanceAfter: 200 }, 'VND')
    ).toBe(-300);
    expect(
      displayAmount({ ...sync, balanceBefore: 0, balanceAfter: 300 }, 'VND')
    ).toBe(300);
  });

  it('keeps the amount of other types', () => {
    expect(displayAmount({ type: ExpenseType.EXPENSE, amount: 5 }, 'VND')).toBe(
      5
    );
  });
});
