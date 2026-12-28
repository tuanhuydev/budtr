import { describe, expect, it } from 'vitest';

import { Asset, AssetType } from '@/types/asset';
import { ExpenseCategory, ExpenseType } from '@/types/common';

import { transactionLabel } from './transactionLabel';

const assets = ['cash', 'bank'].map<Asset>(id => ({
  id,
  name: id.toUpperCase(),
  type: AssetType.CASH,
  currentBalance: 1,
}));
const t = (key: string) => key;

describe('transactionLabel', () => {
  it('names a transfer by its assets', () => {
    const tx = {
      type: ExpenseType.TRANSFER,
      source: 'cash',
      target: 'bank',
      category: ExpenseCategory.NONE,
    };
    expect(transactionLabel(tx, assets, t)).toBe('CASH → BANK');
    expect(transactionLabel({ ...tx, target: 'gone' }, assets, t)).toBe(
      'CASH → transactions.unknownAsset'
    );
  });

  it('names a sync by its asset', () => {
    const tx = {
      type: ExpenseType.SYNC,
      source: 'cash',
      category: ExpenseCategory.NONE,
    };
    expect(transactionLabel(tx, assets, t)).toBe('transactions.SYNC · CASH');
  });

  it('names other transactions by category', () => {
    const tx = {
      type: ExpenseType.EXPENSE,
      source: 'cash',
      category: ExpenseCategory.FOOD,
    };
    expect(transactionLabel(tx, assets, t)).toBe('categories.FOOD');
  });
});
