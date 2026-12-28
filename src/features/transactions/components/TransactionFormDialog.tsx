import DeleteIcon from '@mui/icons-material/DeleteOutline';
import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
} from '@mui/material';

import { useBudtrTranslation } from '@/hooks/useI18n';
import type { Asset } from '@/types/asset';
import { ExpenseType, Transaction } from '@/types/transaction';

import { TransactionForm } from './TransactionForm';

interface TransactionFormDialogProps {
  open: boolean;
  transaction?: Partial<Transaction> | null;
  assets: Asset[];
  expenseAssets: Asset[];
  onSave: (
    data: Partial<Transaction>,
    options?: { keepOpen?: boolean }
  ) => Promise<boolean>;
  onClose: () => void;
  /** Shows a delete button, for layouts without a row menu. */
  onDelete?: () => void;
}

export const TransactionFormDialog = ({
  open,
  transaction,
  assets,
  expenseAssets,
  onSave,
  onClose,
  onDelete,
}: TransactionFormDialogProps) => {
  const { t } = useBudtrTranslation();
  const titleKey = !transaction
    ? 'transactions.createTransaction'
    : transaction.type === ExpenseType.SYNC
      ? 'transactions.syncDetails'
      : 'transactions.editTransaction';

  return (
    <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
      <DialogTitle sx={titleSx}>
        <Box component='span' sx={{ flex: 1 }}>
          {t(titleKey)}
        </Box>
        {onDelete ? (
          <IconButton
            color='error'
            aria-label={t('common.delete')}
            onClick={onDelete}
          >
            <DeleteIcon />
          </IconButton>
        ) : null}
      </DialogTitle>
      <DialogContent>
        <TransactionForm
          // Reset the form by identity, not by effect (react.dev: Resetting state with a key).
          key={transaction?.id ?? 'new'}
          transaction={transaction ?? undefined}
          assets={assets}
          expenseAssets={expenseAssets}
          onSave={onSave}
          onCancel={onClose}
        />
      </DialogContent>
    </Dialog>
  );
};

const titleSx = { display: 'flex', alignItems: 'center', gap: 1 };
