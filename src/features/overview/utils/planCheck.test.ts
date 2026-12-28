import { describe, expect, it } from 'vitest';

import { ExpenseCategory } from '@/types/common';
import type { PlannedSpending } from '@/types/financialProfile';

import { checkPlan } from './planCheck';

const plan = (
  category: ExpenseCategory,
  monthlyAmount: number
): PlannedSpending => ({ category, monthlyAmount, kind: 'essential' });

const spent = (category: ExpenseCategory, amount: number) => ({
  category,
  amount,
});

const { FOOD, GROCERY, INVESTMENT, SHOPPING, TRANSPORTATION, TRAVEL } =
  ExpenseCategory;

describe('checkPlan', () => {
  it('ranks the furthest over first, then the closest to the plan', () => {
    const { rows, overCount } = checkPlan(
      [
        plan(GROCERY, 1000),
        plan(TRANSPORTATION, 1000),
        // 3x its plan, but by less money than dining.
        plan(SHOPPING, 100),
        plan(FOOD, 2000),
      ],
      [
        spent(TRANSPORTATION, 900),
        spent(SHOPPING, 300),
        spent(FOOD, 2400),
        spent(GROCERY, 100),
      ]
    );
    expect(rows.map(row => [row.category, row.status])).toEqual([
      [FOOD, 'over'],
      [SHOPPING, 'over'],
      [TRANSPORTATION, 'close'],
      [GROCERY, 'ok'],
    ]);
    expect(rows[0].overBy).toBe(400);
    expect(overCount).toBe(2);
  });

  it.each([
    [79.9, 79, 'ok'],
    [80, 80, 'close'],
    [99.9, 99, 'close'],
    [100, 100, 'close'],
    [100.1, 100, 'over'],
  ])('spending %d of 100 is %d%% and %s', (amount, percent, status) => {
    const [row] = checkPlan([plan(FOOD, 100)], [spent(FOOD, amount)]).rows;
    expect(row).toMatchObject({ percent, status });
  });

  it('treats any spending on a plan of 0 as over', () => {
    const [food, travel] = checkPlan(
      [plan(TRAVEL, 0), plan(FOOD, 0)],
      [spent(FOOD, 50)]
    ).rows;
    expect(food).toMatchObject({ category: FOOD, status: 'over', overBy: 50 });
    expect(travel).toMatchObject({ category: TRAVEL, status: 'ok' });
  });

  it('totals spending without a plan, leaving out investments', () => {
    const { unplanned } = checkPlan(
      [plan(FOOD, 100)],
      [
        spent(FOOD, 10),
        spent(TRAVEL, 200),
        spent(SHOPPING, 50),
        spent(INVESTMENT, 9000),
      ]
    );
    expect(unplanned).toBe(250);
  });

  it('has no rows without a plan', () => {
    expect(checkPlan([], [spent(FOOD, 10)])).toEqual({
      overCount: 0,
      rows: [],
      unplanned: 10,
    });
  });
});
