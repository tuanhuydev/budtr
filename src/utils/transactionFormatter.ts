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

/**
 * Signed amount in the record's own currency (never a hard-coded one). For a
 * SYNC pass the signed difference (`displayAmount`), which sets the sign.
 */
export const formatTransactionAmount = (
  amount: number,
  type: ExpenseType,
  currency: string,
  locale?: string
): FormattedAmount => {
  const value = amount || 0;
  let sign: FormattedAmount['sign'] = '';
  // Only income is a gain and only an expense is a loss. Transfers, syncs and
  // types this version does not know stay neutral.
  let color: FormattedAmount['color'] = 'text.secondary';
  if (type === ExpenseType.INCOME) {
    sign = '+';
    color = 'success.main';
  } else if (type === ExpenseType.EXPENSE) {
    sign = '-';
    color = 'error.main';
  } else if (type === ExpenseType.SYNC && value !== 0) {
    sign = value > 0 ? '+' : '-';
  }
  const displayText = `${sign}${formatMoney(Math.abs(value), currency, locale)}`;

  return { displayText, color, sign };
};
