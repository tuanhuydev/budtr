import {
  DEFAULT_CURRENCY,
  fromMinor,
  normalizeCurrency,
  toMinor,
} from '@/shared/lib/money';
import { ExpenseType } from '@/types/common';
import type { Transaction } from '@/types/transaction';

type TotalsTx = Pick<Transaction, 'type' | 'amount' | 'currency' | 'category'>;

export interface CategoryTotal {
  category: string;
  /** Integer minor units. */
  minor: number;
  /** Major units, for display and chart values. */
  amount: number;
}

/** Totals of one currency; all minor-unit figures are exact integers. */
export interface CurrencyTotals {
  currency: string;
  incomeMinor: number;
  expenseMinor: number;
  netMinor: number;
  /** Expense categories, largest first. */
  categories: CategoryTotal[];
}

/**
 * Income, expense, net and expense-by-category per currency. Currencies are
 * never added together; the one with the largest turnover comes first.
 */
export function summarizeByCurrency(
  transactions: readonly TotalsTx[],
  fallbackCurrency: string = DEFAULT_CURRENCY
): CurrencyTotals[] {
  const byCurrency = new Map<
    string,
    { income: number; expense: number; categories: Map<string, number> }
  >();

  for (const tx of transactions) {
    if (tx.type !== ExpenseType.INCOME && tx.type !== ExpenseType.EXPENSE) {
      continue;
    }
    const currency = normalizeCurrency(tx.currency, fallbackCurrency);
    const entry = byCurrency.get(currency) ?? {
      income: 0,
      expense: 0,
      categories: new Map<string, number>(),
    };
    const minor = toMinor(tx.amount, currency);
    if (tx.type === ExpenseType.INCOME) {
      entry.income += minor;
    } else {
      entry.expense += minor;
      const key = tx.category || 'OTHER';
      entry.categories.set(key, (entry.categories.get(key) ?? 0) + minor);
    }
    byCurrency.set(currency, entry);
  }

  return [...byCurrency]
    .map(([currency, e]) => ({
      currency,
      incomeMinor: e.income,
      expenseMinor: e.expense,
      netMinor: e.income - e.expense,
      categories: [...e.categories]
        .map(([category, minor]) => ({
          category,
          minor,
          amount: fromMinor(minor, currency),
        }))
        .sort((a, b) => b.minor - a.minor),
    }))
    .sort(
      (a, b) =>
        fromMinor(b.incomeMinor + b.expenseMinor, b.currency) -
          fromMinor(a.incomeMinor + a.expenseMinor, a.currency) ||
        a.currency.localeCompare(b.currency)
    );
}
