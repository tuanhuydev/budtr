import { describe, expect, it } from 'vitest';

import { ExpenseType } from '@/types/common';

import {
  formatChartValue,
  formatTransactionAmount,
} from './transactionFormatter';

describe('formatChartValue', () => {
  it.each([
    [0, '0'],
    [999, '999'],
    [1000, '1k'],
    [1500, '1.5k'],
    [1_000_000, '1 mil'],
    [2_500_000, '2.5 mil'],
    [3_000_000_000, '3 bil'],
    [-1500, '-1.5k'],
    [-2_000_000, '-2 mil'],
  ])('%d -> %s', (input, out) => {
    expect(formatChartValue(input)).toBe(out);
  });
});

describe('formatTransactionAmount', () => {
  it('income is positive green', () => {
    const r = formatTransactionAmount(100, ExpenseType.INCOME, 'VND');
    expect(r.sign).toBe('+');
    expect(r.color).toBe('success.main');
    expect(r.displayText).toBe(`+${(100).toLocaleString()} VND`);
  });

  it('expense is negative red, no currency suffix when omitted', () => {
    const r = formatTransactionAmount(100, ExpenseType.EXPENSE);
    expect(r.sign).toBe('-');
    expect(r.color).toBe('error.main');
    expect(r.displayText).toBe(`-${(100).toLocaleString()}`);
  });

  it('transfer has no sign and secondary colour', () => {
    const r = formatTransactionAmount(100, ExpenseType.TRANSFER, 'USD');
    expect(r.sign).toBe('');
    expect(r.color).toBe('text.secondary');
  });

  it('falls back to 0 for a missing amount', () => {
    const r = formatTransactionAmount(
      undefined as unknown as number,
      ExpenseType.EXPENSE
    );
    expect(r.displayText).toBe('-0');
  });
});
