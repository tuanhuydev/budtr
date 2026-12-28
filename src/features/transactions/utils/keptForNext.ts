import type { ExpenseBehavior, ExpenseType } from '@/types/common';

type KeptValues = {
  type: ExpenseType;
  behavior: ExpenseBehavior;
  source: string;
  createdAt: string;
};

/**
 * What "Create another" carries over: the fields that usually stay the same
 * between entries. The rest starts from its default again.
 */
export const keptForNext = ({
  type,
  behavior,
  source,
  createdAt,
}: KeptValues): KeptValues => ({ type, behavior, source, createdAt });
