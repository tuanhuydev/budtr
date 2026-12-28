import { describe, expect, it } from 'vitest';

import { Asset, AssetType } from '@/types/asset';

import { getMissingRequirements } from './moveRequirements';

const asset = (id: string, currency?: string): Asset => ({
  id,
  name: id,
  type: AssetType.CASH,
  currentBalance: 1,
  currency,
});

const transfer = (hasProfile: boolean, assets: Asset[]) =>
  getMissingRequirements(hasProfile, assets, 'VND');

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
