import { describe, expect, it } from 'vitest';

import { AssetType } from '@/types/asset';

import {
  isExpensableByDefault,
  joinAssetType,
  needsSubType,
  splitAssetType,
} from './assetType';

describe('assetType', () => {
  it.each([
    [AssetType.BALANCE, AssetType.BANK, AssetType.BALANCE],
    [AssetType.SAVING, AssetType.BANK, AssetType.SAVING],
    [AssetType.CASH, AssetType.PHYSICAL, AssetType.CASH],
    [AssetType.GOLD, AssetType.PHYSICAL, AssetType.GOLD],
    [AssetType.BANK, AssetType.BANK, ''],
    [AssetType.PHYSICAL, AssetType.PHYSICAL, ''],
    [AssetType.INVESTMENT, AssetType.INVESTMENT, ''],
  ])('round-trips %s', (type, group, subType) => {
    expect(splitAssetType(type)).toEqual({ group, subType });
    expect(joinAssetType(group, subType)).toBe(type);
  });

  it('asks for a subtype only where there is one', () => {
    expect(needsSubType(AssetType.BANK)).toBe(true);
    expect(needsSubType(AssetType.PHYSICAL)).toBe(true);
    expect(needsSubType(AssetType.INVESTMENT)).toBe(false);
    expect(needsSubType('')).toBe(false);
  });

  it('defaults expensable like the API does', () => {
    const expensable = Object.values(AssetType).filter(isExpensableByDefault);
    expect(expensable.sort()).toEqual(['BALANCE', 'BANK', 'CASH']);
  });
});
