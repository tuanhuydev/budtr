import type { Asset } from '@/types/asset';
import { ExpenseType } from '@/types/common';

/**
 * Assets offered as the source of an income or expense. Only expenses are
 * limited to expense-able assets; `keepId` stays listed so editing an older
 * expense does not drop the source it was saved with.
 */
export const getSourceOptions = (
  type: ExpenseType,
  assets: Asset[],
  expenseAssets: Asset[],
  keepId?: string
): Asset[] => {
  if (type !== ExpenseType.EXPENSE) {
    return assets;
  }
  const allowed = new Set(expenseAssets.map(asset => asset.id));
  return assets.filter(asset => allowed.has(asset.id) || asset.id === keepId);
};

/** True for an existing asset that the current picker no longer offers. */
export const isIneligibleSource = (
  source: string,
  assets: Asset[],
  options: Asset[]
): boolean =>
  assets.some(asset => asset.id === source) &&
  !options.some(asset => asset.id === source);
