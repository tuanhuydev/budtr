import {
  DEFAULT_CURRENCY,
  MinorTotals,
  addToTotals,
  fromMinor,
  normalizeCurrency,
  sortTotals,
  toMinor,
} from '@/shared/lib/money';
import { ExpenseBehavior, ExpenseType } from '@/types/common';
import type { Transaction } from '@/types/transaction';

/** Expense summary of one currency. */
export interface CurrencySummary {
  currency: string;
  /** Integer minor units: the exact figure. */
  spentMinor: number;
  /** `spentMinor` in major units, for display. */
  spent: number;
  /** Fixed share of expenses, 0-100 (rounded). */
  fixedShare: number;
  topCategory: { category: string; share: number };
}

/** One entry per currency, largest spend first; empty with no expenses. */
export interface PeriodSummary {
  byCurrency: CurrencySummary[];
}

type SummaryTx = Pick<
  Transaction,
  'type' | 'amount' | 'behavior' | 'category' | 'currency'
>;

/** Pure expense summary; currencies are summarised apart, never added. */
export function computePeriodSummary(
  transactions: SummaryTx[],
  fallbackCurrency: string = DEFAULT_CURRENCY
): PeriodSummary {
  const spent: MinorTotals = new Map();
  const fixed: MinorTotals = new Map();
  /** currency -> category -> minor units */
  const categories = new Map<string, Map<string, number>>();

  for (const tx of transactions) {
    if (tx.type !== ExpenseType.EXPENSE) continue;
    const code = normalizeCurrency(tx.currency, fallbackCurrency);
    addToTotals(spent, tx.amount, code);
    if (tx.behavior === ExpenseBehavior.FIXED) {
      addToTotals(fixed, tx.amount, code);
    }
    const perCategory = categories.get(code) ?? new Map<string, number>();
    const key = tx.category || 'OTHER';
    perCategory.set(
      key,
      (perCategory.get(key) ?? 0) + toMinor(tx.amount, code)
    );
    categories.set(code, perCategory);
  }

  const byCurrency: CurrencySummary[] = [];
  for (const { currency, minor } of sortTotals(spent)) {
    if (minor <= 0) continue;
    const perCategory = categories.get(currency)!;
    const [category, categoryMinor] = [...perCategory].sort(
      (a, b) => b[1] - a[1]
    )[0];
    byCurrency.push({
      currency,
      spentMinor: minor,
      spent: fromMinor(minor, currency),
      fixedShare: Math.round(((fixed.get(currency) ?? 0) / minor) * 100),
      topCategory: { category, share: (categoryMinor / minor) * 100 },
    });
  }
  return { byCurrency };
}
