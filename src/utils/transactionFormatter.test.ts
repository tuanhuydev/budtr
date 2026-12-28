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
  const fmt = (a: number, t: ExpenseType, c: string) =>
    formatTransactionAmount(a, t, c, 'en-US');

  it('income is positive green, in its own currency', () => {
    const r = fmt(100, ExpenseType.INCOME, 'VND');
    expect(r.sign).toBe('+');
    expect(r.color).toBe('success.main');
    expect(r.displayText).toBe('+₫100');
  });

  it('expense is negative red', () => {
    const r = fmt(100, ExpenseType.EXPENSE, 'USD');
    expect(r.sign).toBe('-');
    expect(r.color).toBe('error.main');
    expect(r.displayText).toBe('-$100.00');
  });

  it('does not label a USD amount as VND', () => {
    expect(fmt(12.5, ExpenseType.EXPENSE, 'USD').displayText).not.toContain(
      '₫'
    );
    expect(fmt(1250000, ExpenseType.EXPENSE, 'VND').displayText).toBe(
      '-₫1,250,000'
    );
  });

  it('transfer has no sign and secondary colour', () => {
    const r = fmt(100, ExpenseType.TRANSFER, 'USD');
    expect(r.sign).toBe('');
    expect(r.color).toBe('text.secondary');
  });

  it('sync shows its signed difference in secondary colour', () => {
    expect(fmt(200_000, ExpenseType.SYNC, 'VND')).toEqual({
      displayText: '+₫200,000',
      color: 'text.secondary',
      sign: '+',
    });
    expect(fmt(-5, ExpenseType.SYNC, 'USD').displayText).toBe('-$5.00');
    expect(fmt(0, ExpenseType.SYNC, 'VND').displayText).toBe('₫0');
  });

  it('an unknown type is not shown as an expense', () => {
    const r = fmt(100, 'LATER' as ExpenseType, 'VND');
    expect(r).toMatchObject({ sign: '', color: 'text.secondary' });
  });

  it('falls back to 0 for a missing amount', () => {
    const r = fmt(undefined as unknown as number, ExpenseType.EXPENSE, 'VND');
    expect(r.displayText).toBe('-₫0');
  });
});
