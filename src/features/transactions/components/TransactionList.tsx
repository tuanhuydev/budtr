import { Box, ButtonBase, Button, SxProps, Typography } from '@mui/material';
import { format, isToday } from 'date-fns';
import { useMemo } from 'react';

import { EmptyState } from '@/components/ui/EmptyState';
import { TransactionIcon } from '@/components/ui/TransactionIcon';
import { useDisplayCurrency } from '@/hooks/useDisplayCurrency';
import { useBudtrTranslation } from '@/hooks/useI18n';
import { formatMinor } from '@/shared/lib/money';
import type { Asset } from '@/types/asset';
import { ExpenseType } from '@/types/common';
import { Transaction } from '@/types/transaction';
import { displayAmount } from '@/utils/syncBalance';
import { formatTransactionAmount } from '@/utils/transactionFormatter';
import { transactionLabel } from '@/utils/transactionLabel';
import { summarizeByCurrency } from '@/utils/transactionTotals';

interface TransactionListProps {
  transactions: Transaction[];
  /** Matches on the server, which can exceed what is loaded. */
  total: number;
  assets: Asset[];
  loading: boolean;
  onSelect: (transaction: Transaction) => void;
  onLoadMore: () => void;
}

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
  const [displayCurrency] = useDisplayCurrency();
  const groups = useMemo(() => groupByDay(transactions), [transactions]);
  const totals = useMemo(
    () => summarizeByCurrency(transactions, displayCurrency),
    [transactions, displayCurrency]
  );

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
          {/* One pair per currency: they are never added together. */}
          {totals.map(group => (
            <Box key={group.currency} sx={SumsSx}>
              <Typography variant='body2' sx={{ color: 'success.main' }}>
                {`+${formatMinor(group.incomeMinor, group.currency)}`}
              </Typography>
              <Typography variant='body2' sx={{ color: 'error.main' }}>
                {`-${formatMinor(group.expenseMinor, group.currency)}`}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {groups.map(([day, items]) => (
        <Box component='section' key={day}>
          <Typography component='h3' variant='caption' sx={DaySx}>
            {dayLabel(new Date(items[0].createdAt))}
          </Typography>
          {items.map(tx => {
            const amount = formatTransactionAmount(
              displayAmount(tx, tx.currency || displayCurrency),
              tx.type,
              tx.currency || displayCurrency
            );
            // A sync already names itself and its asset in the first line.
            const detail =
              tx.type === ExpenseType.TRANSFER
                ? [t('transactions.TRANSFER'), tx.description]
                    .filter(Boolean)
                    .join(' · ')
                : tx.description ||
                  (tx.type !== ExpenseType.SYNC &&
                    assets.find(a => a.id === tx.source)?.name);
            return (
              <ButtonBase key={tx.id} sx={RowSx} onClick={() => onSelect(tx)}>
                <TransactionIcon transaction={tx} />
                <Box sx={RowTextSx}>
                  <Typography variant='body2' noWrap>
                    {transactionLabel(tx, assets, t)}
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
  flexWrap: 'wrap',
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
