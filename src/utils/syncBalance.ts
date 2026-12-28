import { fromMinor, toMinor } from '@/shared/lib/money';
import { ExpenseType } from '@/types/common';
import type { Transaction } from '@/types/transaction';

/** Exact `after - before` in major units. */
export const balanceDifference = (
  before: number,
  after: number,
  currency: string
): number =>
  fromMinor(toMinor(after, currency) - toMinor(before, currency), currency);

/**
 * Amount to show for a transaction. A sync stores the absolute difference, so
 * its sign comes from the two balances.
 */
export const displayAmount = (
  tx: Pick<Transaction, 'type' | 'amount' | 'balanceBefore' | 'balanceAfter'>,
  currency: string
): number =>
  tx.type === ExpenseType.SYNC &&
  tx.balanceBefore !== undefined &&
  tx.balanceAfter !== undefined
    ? balanceDifference(tx.balanceBefore, tx.balanceAfter, currency)
    : tx.amount || 0;
