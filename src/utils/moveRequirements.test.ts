import { describe, expect, it } from 'vitest';

import { Asset, AssetType } from '@/types/asset';
import { ExpenseType } from '@/types/common';

import { getMissingRequirements } from './moveRequirements';

const asset = (id: string, currency?: string): Asset => ({
  id,
  name: id,
  type: AssetType.CASH,
  currentBalance: 1,
  currency,
});

const transfer = (hasProfile: boolean, assets: Asset[]) =>
  getMissingRequirements(ExpenseType.TRANSFER, hasProfile, assets, 'VND');

describe('getMissingRequirements for a transfer', () => {
  it('is met by a profile and two assets of one currency', () => {
    expect(
      transfer(true, [asset('a', 'USD'), asset('b', 'VND'), asset('c', 'vnd')])
    ).toEqual([]);
    expect(transfer(true, [asset('a'), asset('b', 'VND')])).toEqual([]);
  });

  it('names every missing part', () => {
    expect(transfer(false, [asset('a')])).toEqual([
      { kind: 'profile' },
      { kind: 'assets', count: 1 },
    ]);
  });

  it('says when no two assets share a currency', () => {
    expect(transfer(true, [asset('a', 'USD'), asset('b', 'VND')])).toEqual([
      { kind: 'currency', currencies: ['USD', 'VND'] },
    ]);
  });
});

describe('getMissingRequirements for a sync', () => {
  const sync = (hasProfile: boolean, assets: Asset[]) =>
    getMissingRequirements(ExpenseType.SYNC, hasProfile, assets, 'VND');

  it('needs a profile and one asset', () => {
    expect(sync(true, [asset('a')])).toEqual([]);
    expect(sync(true, [asset('a', 'USD'), asset('b', 'VND')])).toEqual([]);
    expect(sync(false, [])).toEqual([
      { kind: 'profile' },
      { kind: 'assets', count: 0 },
    ]);
  });
});
