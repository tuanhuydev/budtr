import { describe, expect, it } from 'vitest';

import {
  ExpenseBehavior,
  ExpenseCategory,
  ExpenseType,
} from '@/types/transaction';

import { buildTransactionPayload } from './buildTransactionPayload';

const values = {
  type: ExpenseType.EXPENSE,
  amount: '12.5',
  category: ExpenseCategory.FOOD,
  behavior: ExpenseBehavior.FIXED,
  source: '',
  target: '',
  createdAt: '2026-12-26',
  description: 'Lunch',
};
/** The body as the API receives it: undefined fields are dropped. */
const body = (...args: Parameters<typeof buildTransactionPayload>) =>
  JSON.parse(JSON.stringify(buildTransactionPayload(...args)));

describe('buildTransactionPayload', () => {
  it('sends an empty source when an edit clears it', () => {
    expect(body(values, 'USD', { id: 't1', source: 'cash' }).source).toBe('');
  });

  it('leaves the source out of a new transaction without one', () => {
    expect(body(values, 'USD')).not.toHaveProperty('source');
  });

  it('sends the picked source', () => {
    const picked = { ...values, source: 'bank' };
    expect(body(picked, 'USD').source).toBe('bank');
    expect(body(picked, 'USD', { source: 'cash' }).source).toBe('bank');
  });

  it('sends both assets of a transfer, without a category', () => {
    const transfer = {
      ...values,
      type: ExpenseType.TRANSFER,
      source: 'cash',
      target: 'bank',
    };
    expect(body(transfer, 'USD')).toMatchObject({
      amount: 12.5,
      source: 'cash',
      target: 'bank',
      category: ExpenseCategory.NONE,
      behavior: ExpenseBehavior.VARIABLE,
    });
  });
});
