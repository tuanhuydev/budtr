import type { ToastService } from '@/types/shell';
import { ExpenseType, Transaction } from '@/types/transaction';

import {
  useCreateTransaction,
  useSyncBalance,
  useUpdateTransaction,
} from './api/useTransactions';
import { useDisplayCurrency } from './useDisplayCurrency';
import { useBudtrTranslation } from './useI18n';
import { useShellService } from './useShellService';

/**
 * Saves what TransactionForm submits and reports the result in a toast.
 * Resolves true when the save succeeded.
 */
export const useSaveTransaction = () => {
  const { t } = useBudtrTranslation();
  const toast = useShellService<ToastService>('toast');
  const [displayCurrency] = useDisplayCurrency();
  const createTransaction = useCreateTransaction();
  const updateTransaction = useUpdateTransaction();
  const syncBalance = useSyncBalance();

  return async (
    data: Partial<Transaction>,
    editing?: Transaction | null
  ): Promise<boolean> => {
    const isSync = data.type === ExpenseType.SYNC;
    const transactionData = {
      type: data.type || '',
      category: data.category || '',
      amount: data.amount || 0,
      currency: data.currency || displayCurrency,
      source: data.source,
      target: data.target,
      behavior: data.behavior,
      description: data.description,
      createdAt: data.createdAt,
    };

    try {
      if (isSync && editing) {
        // Only the description of a saved sync can change.
        await updateTransaction.mutateAsync({
          id: editing.id,
          description: data.description,
        });
      } else if (isSync) {
        const saved = await syncBalance.mutateAsync({
          assetId: data.source ?? '',
          balance: data.balanceAfter ?? 0,
          description: data.description?.trim() || undefined,
        });
        toast?.[saved ? 'success' : 'info'](
          t(saved ? 'transactions.syncSuccess' : 'transactions.alreadyUpToDate')
        );
        return true;
      } else if (editing) {
        await updateTransaction.mutateAsync({
          id: editing.id,
          ...transactionData,
        });
      } else {
        await createTransaction.mutateAsync(transactionData);
      }
    } catch {
      toast?.error(
        t(
          editing
            ? 'transactions.updateFailed'
            : isSync
              ? 'transactions.syncFailed'
              : 'transactions.createFailed'
        )
      );
      return false;
    }
    toast?.success(
      t(editing ? 'transactions.updateSuccess' : 'transactions.createSuccess')
    );
    return true;
  };
};
