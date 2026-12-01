import { describe, expect, it } from 'vitest';

import { Asset, AssetType } from '@/types/asset';
import { ExpenseType } from '@/types/common';

import { getSourceOptions, isIneligibleSource } from './assetOptions';

const asset = (id: string): Asset => ({
  id,
  name: id,
  type: AssetType.CASH,
  currentBalance: 1,
});

const cash = asset('cash');
const gold = asset('gold');
const all = [cash, gold];

describe('getSourceOptions', () => {
  it('limits expenses to expense-able assets', () => {
    expect(getSourceOptions(ExpenseType.EXPENSE, all, [cash])).toEqual([cash]);
  });

  it('offers every asset for income', () => {
    expect(getSourceOptions(ExpenseType.INCOME, all, [cash])).toEqual(all);
  });

  it('keeps the saved source of an edited expense', () => {
    expect(getSourceOptions(ExpenseType.EXPENSE, all, [cash], 'gold')).toEqual(
      all
    );
  });
});

describe('isIneligibleSource', () => {
  it('flags an asset the picker no longer offers', () => {
    expect(isIneligibleSource('gold', all, [cash])).toBe(true);
  });

  it('leaves empty and unknown sources alone', () => {
    expect(isIneligibleSource('', all, [cash])).toBe(false);
    expect(isIneligibleSource('deleted', all, [cash])).toBe(false);
  });
});
