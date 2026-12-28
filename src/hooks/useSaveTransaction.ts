import type { ToastService } from '@/types/shell';
import type { Transaction } from '@/types/transaction';

import {
  useCreateTransaction,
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

  return async (
    data: Partial<Transaction>,
    editing?: Transaction | null
  ): Promise<boolean> => {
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
      if (editing) {
        await updateTransaction.mutateAsync({
          id: editing.id,
          ...transactionData,
        });
      } else {
        await createTransaction.mutateAsync(transactionData);
      }
    } catch {
      toast?.error(
        t(editing ? 'transactions.updateFailed' : 'transactions.createFailed')
      );
      return false;
    }
    toast?.success(
      t(editing ? 'transactions.updateSuccess' : 'transactions.createSuccess')
    );
    return true;
  };
};
