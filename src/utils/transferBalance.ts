import { fromMinor, toMinor } from '@/shared/lib/money';
import type { Asset } from '@/types/asset';
import { ExpenseType } from '@/types/common';
import type { Transaction } from '@/types/transaction';

import { toDateInput } from './formDate';

type SavedTx = Partial<
  Pick<Transaction, 'type' | 'source' | 'target' | 'amount' | 'createdAt'>
>;

/** What a saved transaction did to one asset's balance (as in mfex-api). */
const balanceEffect = (tx: SavedTx, assetId: string): number => {
  const amount = tx.amount ?? 0;
  if (tx.source === assetId) {
    return tx.type === ExpenseType.INCOME ? amount : -amount;
  }
  return tx.type === ExpenseType.TRANSFER && tx.target === assetId ? amount : 0;
};

interface TransferCheckInput {
  source: Asset;
  /** ISO code of the source asset. */
  currency: string;
  amount: number;
  /** The transaction being edited; saving reverses it first. */
  original?: SavedTx;
  /** Local calendar day of the transfer, as `yyyy-MM-dd`. */
  day?: string;
  /** When the source was last synced. */
  lastSyncAt?: string;
}

export interface TransferCheck {
  /** What the source can give, in major units. */
  available: number;
  exceeds: boolean;
  /** Dated before the last sync, so the balance will not change. */
  beforeSync: boolean;
}

export const checkTransferBalance = ({
  source,
  currency,
  amount,
  original,
  day,
  lastSyncAt,
}: TransferCheckInput): TransferCheck => {
  const syncDay = lastSyncAt ? toDateInput(lastSyncAt) : '';
  const isBeforeSync = (value?: string) => !!value && value < syncDay;
  const beforeSync = isBeforeSync(day);
  // An original from before the sync never touched this balance either.
  const counted =
    original &&
    !isBeforeSync(original.createdAt && toDateInput(original.createdAt))
      ? original
      : undefined;
  const undone = toMinor(
    counted ? -balanceEffect(counted, source.id) : 0,
    currency
  );
  const availableMinor = toMinor(source.currentBalance, currency) + undone;
  const amountMinor = toMinor(amount, currency);
  return {
    available: fromMinor(availableMinor, currency),
    beforeSync,
    // Taking no more than the saved transaction already took never lowers the
    // balance, so an overdrawn source does not lock its older transfers.
    exceeds:
      !beforeSync && amountMinor > availableMinor && amountMinor > undone,
  };
};
