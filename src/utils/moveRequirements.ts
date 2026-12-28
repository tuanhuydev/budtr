import { normalizeCurrency } from '@/shared/lib/money';
import type { Asset } from '@/types/asset';
import { ExpenseType } from '@/types/common';

/** Transaction types that change balances without income or expense. */
export type MoveType = ExpenseType.TRANSFER | ExpenseType.SYNC;

export type MissingRequirement =
  | { kind: 'profile' }
  | { kind: 'assets'; count: number }
  | { kind: 'currency'; currencies: string[] };

/**
 * What the user still has to set up before a new transfer or sync. Checked in the app
 * only; the API does not enforce it.
 */
export const getMissingRequirements = (
  type: MoveType,
  hasProfile: boolean,
  assets: Asset[],
  fallbackCurrency: string
): MissingRequirement[] => {
  const missing: MissingRequirement[] = [];
  if (!hasProfile) missing.push({ kind: 'profile' });

  const isSync = type === ExpenseType.SYNC;
  if (assets.length < (isSync ? 1 : 2)) {
    missing.push({ kind: 'assets', count: assets.length });
    return missing;
  }
  if (isSync) return missing;

  const currencies = assets.map(asset =>
    normalizeCurrency(asset.currency, fallbackCurrency)
  );
  const distinct = [...new Set(currencies)];
  if (distinct.length === currencies.length) {
    missing.push({ kind: 'currency', currencies: distinct });
  }
  return missing;
};
