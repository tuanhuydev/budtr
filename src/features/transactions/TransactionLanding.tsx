import AddIcon from '@mui/icons-material/Add';
import {
  Box,
  Button,
  CircularProgress,
  Fab,
  Menu,
  MenuItem,
  useMediaQuery,
} from '@mui/material';
import { GridPaginationModel } from '@mui/x-data-grid';
import { useState, useMemo, useCallback } from 'react';

import { ConfirmDeleteDialog } from '@/components/ConfirmDeleteDialog';
import { PHONE } from '@/configs/theme';
import { useAssets } from '@/hooks/api/useAssets';
import {
  useTransactions,
  useCreateTransaction,
  useUpdateTransaction,
  useDeleteTransaction,
} from '@/hooks/api/useTransactions';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useDisplayCurrency } from '@/hooks/useDisplayCurrency';
import { useBudtrTranslation } from '@/hooks/useI18n';
import { useShellService } from '@/hooks/useShellService';
import type { ToastService } from '@/types/shell';
import { Transaction } from '@/types/transaction';

import { PeriodButton } from './components/PeriodButton';
import { TransactionFormDialog } from './components/TransactionFormDialog';
import { TransactionList } from './components/TransactionList';
import { TransactionQueryInput } from './components/TransactionQueryInput';
import { TransactionSummary } from './components/TransactionSummary';
import { TransactionTable } from './components/TransactionTable';
import { defaultDateTokens } from './utils/defaultDateTokens';
import { parseTransactionQuery } from './utils/parseTransactionQuery';
import { Period, presetPeriod } from './utils/period';
import { toFetchParams } from './utils/toFetchParams';

const PHONE_PAGE_SIZE = 50;

export const TransactionLanding = () => {
  // region Hooks
  const { t } = useBudtrTranslation();
  const toast = useShellService<ToastService>('toast');
  // Phones get a list with a period button instead of the table and date tags.
  const isPhone = useMediaQuery(PHONE.replace('@media ', ''), { noSsr: true });
  const [period, setPeriod] = useState<Period>(() => presetPeriod('thisMonth'));
  const [phoneLimit, setPhoneLimit] = useState(PHONE_PAGE_SIZE);

  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({
    page: 0,
    pageSize: 10,
  });

  const [defaultTokens] = useState(() => defaultDateTokens());
  const [query, setQuery] = useState(() =>
    isPhone ? '' : defaultTokens.join(' ')
  );
  // The search box is keyed by layout and remounts with that layout's default
  // query, so the query follows it (adjusted while rendering, not in an effect).
  const [queryLayout, setQueryLayout] = useState(isPhone);
  if (queryLayout !== isPhone) {
    setQueryLayout(isPhone);
    setQuery(isPhone ? '' : defaultTokens.join(' '));
  }
  const debouncedQuery = useDebouncedValue(query, 300);
  const parsedQuery = useMemo(
    () => parseTransactionQuery(debouncedQuery),
    [debouncedQuery]
  );
  const typedDates = !!(parsedQuery.start || parsedQuery.end);
  const filterParams = useMemo(
    () =>
      toFetchParams(
        isPhone && !typedDates ? { ...parsedQuery, ...period } : parsedQuery
      ),
    [parsedQuery, isPhone, typedDates, period]
  );

  // Reset to first page whenever the effective filters change, adjusting state
  // while rendering (react.dev: You Might Not Need an Effect) so the stale page
  // is never fetched for the new filters.
  const filterKey = JSON.stringify(filterParams);
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  if (prevFilterKey !== filterKey) {
    setPrevFilterKey(filterKey);
    setPaginationModel(prev => ({ ...prev, page: 0 }));
    setPhoneLimit(PHONE_PAGE_SIZE);
  }

  // React Query hooks
  const {
    data: transactionsData,
    isLoading: transactionsLoading,
    isFetching: transactionsFetching,
  } = useTransactions(
    {
      ...filterParams,
      page: isPhone ? 0 : paginationModel.page,
      pageSize: isPhone ? phoneLimit : paginationModel.pageSize,
    },
    // Keep the table (and the focused search box) mounted while refetching.
    { keepPreviousData: true }
  );
  const { data: assets = [], isLoading: assetsLoading } = useAssets();
  const { data: expenseAssets = [], isLoading: expenseAssetsLoading } =
    useAssets({ expensable: true });
  const [displayCurrency] = useDisplayCurrency();
  const createTransactionMutation = useCreateTransaction();
  const updateTransactionMutation = useUpdateTransaction();
  const deleteTransactionMutation = useDeleteTransaction();

  const transactions = transactionsData?.transactions ?? [];

  // keepPreviousData keeps the last total while a new filter set loads.
  const rowCount = transactionsData?.total ?? 0;

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const handleMenuClick = useCallback(
    (event: React.MouseEvent<HTMLElement>, transaction: Transaction) => {
      setAnchorEl(event.currentTarget);
      setSelectedTransaction(transaction);
    },
    []
  );

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleEditClick = () => {
    if (selectedTransaction) {
      setModalOpen(true);
    }
    handleMenuClose();
  };

  const handleDeleteClick = () => {
    setDeleteDialogOpen(true);
    handleMenuClose();
  };

  const handleRowSelect = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setModalOpen(true);
  };

  const handleModalOpen = () => {
    setSelectedTransaction(null);
    setModalOpen(true);
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setSelectedTransaction(null);
  };

  const handleSave = async (
    data: Partial<Transaction>,
    options?: { keepOpen?: boolean }
  ): Promise<boolean> => {
    const isEdit = !!selectedTransaction;

    try {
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

      if (isEdit) {
        await updateTransactionMutation.mutateAsync({
          id: selectedTransaction.id,
          ...transactionData,
        });
      } else {
        await createTransactionMutation.mutateAsync(transactionData);
      }

      toast?.success(
        t(isEdit ? 'transactions.updateSuccess' : 'transactions.createSuccess')
      );
      // "Create another" only applies to new transactions; the form resets
      // itself and the dialog stays open for the next entry.
      if (!(options?.keepOpen && !isEdit)) handleModalClose();
      return true;
    } catch {
      toast?.error(
        t(isEdit ? 'transactions.updateFailed' : 'transactions.createFailed')
      );
      return false;
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedTransaction) return;

    try {
      await deleteTransactionMutation.mutateAsync(selectedTransaction.id);
      toast?.success(t('transactions.deleteSuccess'));
    } catch {
      toast?.error(t('transactions.deleteFailed'));
    } finally {
      setDeleteDialogOpen(false);
      // Open when deleting from the phone's edit dialog.
      setModalOpen(false);
      setSelectedTransaction(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
  };

  if (transactionsLoading || assetsLoading || expenseAssetsLoading) {
    return (
      <Box sx={LoadingContainerSx}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={containerSx}>
      <Box sx={headerSx}>
        <Box sx={toolbarSx}>
          {/* Remounts across layouts so each starts with its own tags. */}
          <TransactionQueryInput
            key={isPhone ? 'phone' : 'desktop'}
            defaultTokens={isPhone ? undefined : defaultTokens}
            onQueryChange={setQuery}
          />
          {isPhone ? (
            <PeriodButton
              value={typedDates ? parsedQuery : period}
              onChange={setPeriod}
              disabled={typedDates}
            />
          ) : (
            <Button variant='contained' onClick={handleModalOpen}>
              {t('common.create')}
            </Button>
          )}
        </Box>
      </Box>

      {isPhone ? (
        <Box sx={phoneContentSx}>
          <TransactionList
            transactions={transactions}
            total={rowCount}
            assets={assets}
            loading={transactionsFetching}
            onSelect={handleRowSelect}
            onLoadMore={() => setPhoneLimit(limit => limit + PHONE_PAGE_SIZE)}
          />
          <Fab
            color='primary'
            aria-label={t('common.create')}
            onClick={handleModalOpen}
            sx={fabSx}
          >
            <AddIcon />
          </Fab>
        </Box>
      ) : (
        <Box sx={contentSx}>
          <TransactionTable
            transactions={transactions}
            rowCount={rowCount}
            paginationModel={paginationModel}
            onPaginationModelChange={setPaginationModel}
            loading={transactionsFetching}
            onMenuClick={handleMenuClick}
          />
          <TransactionSummary transactions={transactions} />
        </Box>
      )}

      {/* Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleEditClick}>{t('common.edit')}</MenuItem>
        <MenuItem onClick={handleDeleteClick} sx={{ color: 'error.main' }}>
          {t('common.delete')}
        </MenuItem>
      </Menu>

      <TransactionFormDialog
        open={modalOpen}
        transaction={selectedTransaction}
        assets={assets}
        expenseAssets={expenseAssets}
        onSave={handleSave}
        onClose={handleModalClose}
        onDelete={
          isPhone && selectedTransaction
            ? () => setDeleteDialogOpen(true)
            : undefined
        }
      />

      <ConfirmDeleteDialog
        open={deleteDialogOpen}
        title={t('transactions.confirmDelete')}
        message={t('transactions.deleteConfirmMessage')}
        onConfirm={handleDeleteConfirm}
        onClose={handleDeleteCancel}
      />
    </Box>
  );
};

// Styles
const containerSx = {
  p: { xs: 2, sm: 3 },
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
};

const headerSx = {
  mb: 2,
  mt: { xs: 2, md: 1 },
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
};

const toolbarSx = {
  display: 'flex',
  alignItems: 'center',
  width: '100%',
  gap: { xs: 1, md: 2 },
};

// Keeps the last row clear of the floating button.
const phoneContentSx = { pb: 10 };

const fabSx = { position: 'fixed', right: 24, bottom: 24 };

const contentSx = {
  flex: 1,
  minHeight: 0,
  display: 'flex',
  gap: 2,
  flexDirection: { xs: 'column', md: 'row' },
};

const LoadingContainerSx = {
  ...containerSx,
  justifyContent: 'center',
  alignItems: 'center',
};
