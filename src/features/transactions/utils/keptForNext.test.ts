import { describe, expect, it } from 'vitest';

import { ExpenseBehavior, ExpenseCategory, ExpenseType } from '@/types/common';

import { keptForNext } from './keptForNext';

describe('keptForNext', () => {
  it('keeps type, behavior, source and date, and nothing else', () => {
    const saved = {
      type: ExpenseType.TRANSFER,
      behavior: ExpenseBehavior.VARIABLE,
      source: 'bank',
      createdAt: '2026-12-20',
      amount: '50000',
      category: ExpenseCategory.TRAVEL,
      target: 'cash',
      description: 'Taxi',
    };
    expect(keptForNext(saved)).toEqual({
      type: ExpenseType.TRANSFER,
      behavior: ExpenseBehavior.VARIABLE,
      source: 'bank',
      createdAt: '2026-12-20',
    });
  });
});
