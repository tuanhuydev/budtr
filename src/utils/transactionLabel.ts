import type { Asset } from '@/types/asset';
import { ExpenseType } from '@/types/common';
import type { Transaction } from '@/types/transaction';

type LabelTx = Pick<Transaction, 'type' | 'source' | 'target' | 'category'>;

/** Transfers and syncs have no category or behaviour of their own. */
export const isMoveType = (type: ExpenseType): boolean =>
  type === ExpenseType.TRANSFER || type === ExpenseType.SYNC;

/**
 * Name of a transaction in lists and tables: "Source → Target" for a
 * transfer, "Sync · Asset" for a sync, else its category.
 */
export const transactionLabel = (
  tx: LabelTx,
  assets: Asset[],
  t: (key: string) => string
): string => {
  const assetName = (id?: string) =>
    assets.find(asset => asset.id === id)?.name ??
    t('transactions.unknownAsset');

  if (tx.type === ExpenseType.TRANSFER) {
    return `${assetName(tx.source)} → ${assetName(tx.target)}`;
  }
  if (tx.type === ExpenseType.SYNC) {
    return `${t('transactions.SYNC')} · ${assetName(tx.source)}`;
  }
  return t(`categories.${tx.category || 'OTHER'}`);
};
