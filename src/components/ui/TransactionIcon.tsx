import TransferIcon from '@mui/icons-material/SwapHorizOutlined';

import { ExpenseType } from '@/types/common';
import type { Transaction } from '@/types/transaction';

import { CategoryIcon } from './CategoryIcon';

interface TransactionIconProps {
  transaction: Pick<Transaction, 'type' | 'category'>;
}

/** Category glyph, or the type's own for transfers. Decorative. */
export const TransactionIcon = ({ transaction }: TransactionIconProps) => {
  if (transaction.type === ExpenseType.TRANSFER) {
    return <TransferIcon aria-hidden sx={moveIconSx} />;
  }
  return <CategoryIcon category={transaction.category || 'OTHER'} />;
};

const moveIconSx = { fontSize: 18, flexShrink: 0, color: 'text.secondary' };
