import {
  ExpenseBehavior,
  ExpenseCategory,
  ExpenseType,
  Transaction,
} from '@/types/transaction';
import { fromDateInput } from '@/utils/formDate';

interface TransactionValues {
  type: ExpenseType;
  amount: string;
  category: ExpenseCategory;
  behavior: ExpenseBehavior;
  source: string;
  target: string;
  createdAt: string;
  description: string;
}

/** What the transaction form saves; `original` is the record being edited. */
export const buildTransactionPayload = (
  values: TransactionValues,
  currency: string,
  original?: Partial<Transaction>
): Partial<Transaction> => {
  const shared = {
    type: values.type,
    amount: Number(values.amount),
    description: values.description,
    currency,
    createdAt: values.createdAt
      ? fromDateInput(values.createdAt, original?.createdAt)
      : undefined,
  };

  if (values.type === ExpenseType.TRANSFER) {
    return {
      ...shared,
      category: ExpenseCategory.NONE,
      behavior: ExpenseBehavior.VARIABLE,
      source: values.source,
      target: values.target,
    };
  }

  return {
    ...shared,
    category: values.category,
    behavior: values.behavior,
    // The API keeps fields an update leaves out, so clearing the source of a
    // saved transaction has to be sent as an empty string.
    source: values.source || (original ? '' : undefined),
  };
};
