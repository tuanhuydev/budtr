import { Box, ButtonBase, Button, SxProps, Typography } from '@mui/material';
import { format, isToday } from 'date-fns';
import { useMemo } from 'react';

import { CategoryIcon } from '@/components/ui/CategoryIcon';
import { EmptyState } from '@/components/ui/EmptyState';
import { useBudtrTranslation } from '@/hooks/useI18n';
import type { Asset } from '@/types/asset';
import { ExpenseType } from '@/types/common';
import { Transaction } from '@/types/transaction';
import { formatTransactionAmount } from '@/utils/transactionFormatter';

interface TransactionListProps {
  transactions: Transaction[];
  /** Matches on the server, which can exceed what is loaded. */
  total: number;
  assets: Asset[];
  loading: boolean;
  onSelect: (transaction: Transaction) => void;
  onLoadMore: () => void;
}

const sumOf = (transactions: Transaction[], type: ExpenseType) =>
  transactions
    .filter(tx => tx.type === type)
    .reduce((sum, tx) => sum + tx.amount, 0);

const groupByDay = (transactions: Transaction[]) => {
  const groups = new Map<string, Transaction[]>();
  transactions.forEach(tx => {
    const day = format(new Date(tx.createdAt), 'yyyy-MM-dd');
    groups.set(day, [...(groups.get(day) ?? []), tx]);
  });
  return Array.from(groups.entries());
};

/** Phone view of the transactions: totals, then rows grouped by day. */
export const TransactionList = ({
  transactions,
  total,
  assets,
  loading,
  onSelect,
  onLoadMore,
}: TransactionListProps) => {
  const { t, i18n } = useBudtrTranslation();
  const groups = useMemo(() => groupByDay(transactions), [transactions]);

  if (!transactions.length) {
    return loading ? null : <EmptyState />;
  }

  const dayLabel = (date: Date) => {
    const text = new Intl.DateTimeFormat(i18n?.language ?? 'en', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    }).format(date);
    return isToday(date) ? `${t('overview.today')} · ${text}` : text;
  };

  const income = formatTransactionAmount(
    sumOf(transactions, ExpenseType.INCOME),
    ExpenseType.INCOME
  );
  const expense = formatTransactionAmount(
    sumOf(transactions, ExpenseType.EXPENSE),
    ExpenseType.EXPENSE
  );
  const hasMore = transactions.length < total;

  return (
    <Box>
      <Box sx={TotalsSx}>
        {/* Says "shown" while the sums cover only part of the matches. */}
        <Typography variant='caption' color='text.secondary'>
          {hasMore
            ? `${transactions.length}/${total} ${t('transactions.shown')}`
            : `${total} ${t(`transactions.${total === 1 ? 'countOne' : 'count'}`)}`}
        </Typography>
        <Box sx={SumsSx}>
          <Typography variant='body2' sx={{ color: income.color }}>
            {income.displayText}
          </Typography>
          <Typography variant='body2' sx={{ color: expense.color }}>
            {expense.displayText}
          </Typography>
        </Box>
      </Box>

      {groups.map(([day, items]) => (
        <Box component='section' key={day}>
          <Typography component='h3' variant='caption' sx={DaySx}>
            {dayLabel(new Date(items[0].createdAt))}
          </Typography>
          {items.map(tx => {
            const amount = formatTransactionAmount(tx.amount, tx.type);
            const detail =
              tx.description || assets.find(a => a.id === tx.source)?.name;
            const category = tx.category || 'OTHER';
            return (
              <ButtonBase key={tx.id} sx={RowSx} onClick={() => onSelect(tx)}>
                <CategoryIcon category={category} />
                <Box sx={RowTextSx}>
                  <Typography variant='body2' noWrap>
                    {tx.type === ExpenseType.TRANSFER
                      ? t('transactions.TRANSFER')
                      : t(`categories.${category}`)}
                  </Typography>
                  {detail ? (
                    <Typography variant='caption' color='text.secondary' noWrap>
                      {detail}
                    </Typography>
                  ) : null}
                </Box>
                <Typography
                  variant='body2'
                  sx={{ ...AmountSx, color: amount.color }}
                >
                  {amount.displayText}
                </Typography>
              </ButtonBase>
            );
          })}
        </Box>
      ))}

      {hasMore ? (
        <Button
          variant='text'
          fullWidth
          disabled={loading}
          onClick={onLoadMore}
        >
          {t('transactions.loadMore')}
        </Button>
      ) : null}
    </Box>
  );
};

const TotalsSx: SxProps = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: 1,
  pb: 1,
  borderBottom: '1px solid',
  borderColor: 'divider',
};

const SumsSx: SxProps = {
  display: 'flex',
  gap: 1.5,
  fontWeight: 600,
  fontVariantNumeric: 'tabular-nums',
};

const DaySx: SxProps = {
  display: 'block',
  color: 'text.secondary',
  pt: 1.5,
  pb: 0.5,
};

const RowSx: SxProps = {
  width: '100%',
  minHeight: 56,
  display: 'flex',
  alignItems: 'center',
  gap: 1.5,
  textAlign: 'left',
  borderBottom: '1px solid',
  borderColor: 'divider',
  '&.Mui-focusVisible': { bgcolor: 'action.hover' },
};

const RowTextSx: SxProps = {
  flex: 1,
  minWidth: 0,
  display: 'flex',
  flexDirection: 'column',
};

const AmountSx = {
  fontWeight: 600,
  fontVariantNumeric: 'tabular-nums',
  whiteSpace: 'nowrap',
};
