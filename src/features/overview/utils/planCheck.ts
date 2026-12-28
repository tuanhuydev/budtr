import type { CategoryBreakdownItem } from '@/types/charts';
import { ExpenseCategory } from '@/types/common';
import type { PlannedSpending } from '@/types/financialProfile';

export type PlanStatus = 'over' | 'close' | 'ok';

export type PlanCheckRow = {
  category: string;
  planned: number;
  actual: number;
  /** Above 0 only when over plan. */
  overBy: number;
  /** Whole percent of the plan used, rounded down so 99.9% is not "100%". */
  percent: number;
  status: PlanStatus;
};

export type PlanCheck = {
  overCount: number;
  /** Most urgent first: furthest over plan, then closest to it. */
  rows: PlanCheckRow[];
  /** Spent in categories that have no plan. */
  unplanned: number;
};

const CLOSE_PERCENT = 80;

const toRow = (
  { category, monthlyAmount: planned }: PlannedSpending,
  actual: number
): PlanCheckRow => {
  const overBy = Math.max(actual - planned, 0);
  // A plan of 0 is used up by any spending.
  const used = planned > 0 ? (actual / planned) * 100 : actual > 0 ? 100 : 0;
  const percent = Math.floor(used);
  return {
    category,
    planned,
    actual,
    overBy,
    percent,
    status: overBy > 0 ? 'over' : percent >= CLOSE_PERCENT ? 'close' : 'ok',
  };
};

/** This month's spending against the monthly plan, both in one currency. */
export const checkPlan = (
  plan: PlannedSpending[],
  spending: Pick<CategoryBreakdownItem, 'category' | 'amount'>[]
): PlanCheck => {
  const spent = new Map(spending.map(item => [item.category, item.amount]));
  const planned = new Set<string>(plan.map(line => line.category));

  const rows = plan
    .map(line => toRow(line, spent.get(line.category) ?? 0))
    .sort((a, b) => b.overBy - a.overBy || b.percent - a.percent);

  const unplanned = spending
    .filter(
      item =>
        !planned.has(item.category) &&
        // Money invested is saved, not spent.
        item.category !== ExpenseCategory.INVESTMENT
    )
    .reduce((sum, item) => sum + item.amount, 0);

  return {
    overCount: rows.filter(row => row.status === 'over').length,
    rows,
    unplanned,
  };
};
