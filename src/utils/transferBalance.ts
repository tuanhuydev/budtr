import { fromMinor, toMinor } from '@/shared/lib/money';
import type { Asset } from '@/types/asset';
import { ExpenseType } from '@/types/common';
import type { Transaction } from '@/types/transaction';

type SavedTx = Partial<
  Pick<Transaction, 'type' | 'source' | 'target' | 'amount'>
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
}

export interface TransferCheck {
  /** What the source can give, in major units. */
  available: number;
  exceeds: boolean;
}

export const checkTransferBalance = ({
  source,
  currency,
  amount,
  original,
}: TransferCheckInput): TransferCheck => {
  const undone = toMinor(
    original ? -balanceEffect(original, source.id) : 0,
    currency
  );
  const availableMinor = toMinor(source.currentBalance, currency) + undone;
  const amountMinor = toMinor(amount, currency);
  return {
    available: fromMinor(availableMinor, currency),
    // Taking no more than the saved transaction already took never lowers the
    // balance, so an overdrawn source does not lock its older transfers.
    exceeds: amountMinor > availableMinor && amountMinor > undone,
  };
};
