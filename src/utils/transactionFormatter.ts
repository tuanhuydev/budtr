import { formatMoney } from '@/shared/lib/money';
import { ExpenseType } from '@/types/common';

export interface FormattedAmount {
  displayText: string;
  /** Theme palette key, so it follows light and dark mode. */
  color: 'success.main' | 'error.main' | 'text.secondary';
  sign: '+' | '-' | '';
}

export const formatChartValue = (value: number): string => {
  const absValue = Math.abs(value);
  if (absValue >= 1_000_000_000) {
    return `${(value / 1_000_000_000).toFixed(1).replace(/\.0$/, '')} bil`;
  }
  if (absValue >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, '')} mil`;
  }
  if (absValue >= 1_000) {
    return `${(value / 1_000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return value.toFixed(0);
};

/** Signed amount in the record's own currency (never a hard-coded one). */
export const formatTransactionAmount = (
  amount: number,
  type: ExpenseType,
  currency: string,
  locale?: string
): FormattedAmount => {
  // A transfer only moves money between assets, so it is neither a gain nor a loss.
  const isTransfer = type === ExpenseType.TRANSFER;
  const isIncome = type === ExpenseType.INCOME;
  const sign = isTransfer ? '' : isIncome ? '+' : '-';
  const color = isTransfer
    ? 'text.secondary'
    : isIncome
      ? 'success.main'
      : 'error.main';
  const displayText = `${sign}${formatMoney(Math.abs(amount || 0), currency, locale)}`;

  return { displayText, color, sign };
};
