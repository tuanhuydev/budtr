import { Box, SxProps, Typography } from '@mui/material';
import { useMemo } from 'react';

import { EmptyState } from '@/components/ui/EmptyState';
import { useCategoryColor } from '@/hooks/useCategoryColor';
import { useDisplayCurrency } from '@/hooks/useDisplayCurrency';
import { useBudtrTranslation } from '@/hooks/useI18n';
import { formatMinor } from '@/shared/lib/money';
import { Transaction } from '@/types/transaction';
import { summarizeByCurrency } from '@/utils/transactionTotals';

interface TransactionSummaryProps {
  transactions: Transaction[];
}

export const TransactionSummary = ({
  transactions,
}: TransactionSummaryProps) => {
  const categoryColor = useCategoryColor();
  const { t } = useBudtrTranslation();

  const [displayCurrency] = useDisplayCurrency();
  const groups = useMemo(
    () => summarizeByCurrency(transactions, displayCurrency),
    [transactions, displayCurrency]
  );
  const multi = groups.length > 1;

  if (transactions.length === 0) {
    return (
      <Box sx={ContainerSx}>
        <Typography component='h3' sx={TitleSx}>
          {t('transactions.summary')}
        </Typography>
        <EmptyState />
      </Box>
    );
  }

  return (
    <Box sx={ContainerSx}>
      <Typography component='h3' sx={TitleSx}>
        {t('transactions.summary')}
      </Typography>

      {groups.map(group => {
        const money = (minor: number) => formatMinor(minor, group.currency);
        return (
          <Box key={group.currency} sx={{ mb: multi ? 2 : 0 }}>
            {multi && (
              <Typography variant='caption' color='text.secondary'>
                {group.currency}
              </Typography>
            )}
            <Box sx={TotalsSx}>
              <Box sx={TotalRowSx}>
                <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                  {t('transactions.totalIncome')}
                </Typography>
                <Typography
                  variant='body2'
                  sx={{ fontWeight: 600, color: 'success.main' }}
                >
                  {`+${money(group.incomeMinor)}`}
                </Typography>
              </Box>
              <Box sx={TotalRowSx}>
                <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                  {t('transactions.totalExpense')}
                </Typography>
                <Typography
                  variant='body2'
                  sx={{ fontWeight: 600, color: 'error.main' }}
                >
                  {`-${money(group.expenseMinor)}`}
                </Typography>
              </Box>
              <Box sx={DividerSx} />
              <Box sx={TotalRowSx}>
                <Typography variant='body2' sx={{ fontWeight: 700 }}>
                  {t('transactions.net')}
                </Typography>
                <Typography
                  variant='body2'
                  sx={{
                    fontWeight: 700,
                    color: group.netMinor >= 0 ? 'success.main' : 'error.main',
                  }}
                >
                  {group.netMinor >= 0 ? '+' : '-'}
                  {money(Math.abs(group.netMinor))}
                </Typography>
              </Box>
            </Box>

            {group.categories.length > 0 && (
              <Box sx={{ mt: 2 }}>
                <Typography variant='body2' sx={{ fontWeight: 600, mb: 1 }}>
                  {t('transactions.byCategory')}
                </Typography>
                <Box sx={CategoryListSx}>
                  {group.categories.map(({ category, minor }) => (
                    <Box key={category} sx={CategoryRowSx}>
                      <Box
                        sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                      >
                        <Box
                          sx={{
                            ...ColorDotSx,
                            backgroundColor: categoryColor(category),
                          }}
                        />
                        <Typography variant='body2'>
                          {t(`categories.${category}`)}
                        </Typography>
                      </Box>
                      <Typography variant='body2' sx={{ fontWeight: 600 }}>
                        {`-${money(minor)}`}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              </Box>
            )}
          </Box>
        );
      })}
    </Box>
  );
};

// Styles
const CategoryListSx: SxProps = {
  maxHeight: 120,
  overflow: 'auto',
};

const ContainerSx: SxProps = {
  width: { xs: '100%', md: 300 },
  minHeight: 400,
  maxHeight: 520,
  overflow: 'auto',
  bgcolor: 'background.paper',
  border: '1px solid',
  borderColor: 'divider',
  borderRadius: 2,
  p: 2,
  display: 'flex',
  flexDirection: 'column',
};

const TitleSx: SxProps = {
  mb: 1.5,
  color: 'text.secondary',
};

const TotalsSx: SxProps = {
  display: 'flex',
  flexDirection: 'column',
  gap: 1,
};

const TotalRowSx: SxProps = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
};

const DividerSx: SxProps = {
  borderTop: '1px solid',
  borderColor: 'divider',
  my: 0.5,
};

const CategoryRowSx: SxProps = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  py: 0.5,
};

const ColorDotSx: SxProps = {
  width: 10,
  height: 10,
  borderRadius: '50%',
};
