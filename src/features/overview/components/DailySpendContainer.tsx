import {
  Box,
  Button,
  List,
  ListItemButton,
  ListItemText,
  MenuItem,
  Paper,
  Select,
  SelectChangeEvent,
  SxProps,
  TextField,
  Typography,
} from '@mui/material';
import { ReactNode, useState } from 'react';

import { AmountInput } from '@/components/AmountInput';
import { CategoryIcon } from '@/components/ui/CategoryIcon';
import { EmptyState } from '@/components/ui/EmptyState';
import { MoneyText } from '@/components/ui/MoneyText';
import { WidgetCard } from '@/components/ui/WidgetCard';
import { categoryOptions, creatableTypes } from '@/configs/constants';
import { TransactionForm } from '@/features/transactions/components/TransactionForm';
import { CreateTransactionDTO } from '@/features/transactions/dto/CreateTransactionDTO';
import {
  useCreateTransaction,
  useTransactionSuggestions,
} from '@/hooks/api/useTransactions';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useDisplayCurrency } from '@/hooks/useDisplayCurrency';
import { useBudtrTranslation } from '@/hooks/useI18n';
import { useSaveTransaction } from '@/hooks/useSaveTransaction';
import { normalizeCurrency } from '@/shared/lib/money';
import { Asset } from '@/types/asset';
import {
  DropdownOption,
  ExpenseBehavior,
  ExpenseCategory,
  ExpenseType,
} from '@/types/common';
import { Transaction } from '@/types/transaction';
import { getSourceOptions, isIneligibleSource } from '@/utils/assetOptions';
import { displayAmount } from '@/utils/syncBalance';
import { isMoveType, transactionLabel } from '@/utils/transactionLabel';

const DEFAULT_FORM_VALUES: CreateTransactionDTO = {
  type: ExpenseType.EXPENSE,
  category: ExpenseCategory.FOOD,
  amount: 0,
  // Replaced on save by the source asset's currency (or the display one).
  currency: '',
  source: '',
  behavior: ExpenseBehavior.FIXED,
};

const SUGGESTION_DEBOUNCE_MS = 400;

interface DailySpendContainerProps {
  transactions: Transaction[];
  assets: Asset[];
  expenseAssets: Asset[];
}

export const DailySpendContainer = ({
  transactions,
  assets,
  expenseAssets,
}: DailySpendContainerProps) => {
  const { t } = useBudtrTranslation();
  const createTransactionMutation = useCreateTransaction();
  const saveTransaction = useSaveTransaction();
  const [displayCurrency] = useDisplayCurrency();

  const [formData, setFormData] =
    useState<CreateTransactionDTO>(DEFAULT_FORM_VALUES);
  const debouncedAmount = useDebouncedValue(
    formData.amount,
    SUGGESTION_DEBOUNCE_MS
  );
  const [suggestionsDismissed, setSuggestionsDismissed] = useState(false);
  // A new debounced amount re-enables suggestions (react.dev: Adjusting some
  // state when a prop changes, instead of an effect).
  const [dismissedFor, setDismissedFor] = useState(debouncedAmount);
  if (dismissedFor !== debouncedAmount) {
    setDismissedFor(debouncedAmount);
    setSuggestionsDismissed(false);
  }

  const currency = normalizeCurrency(
    assets.find(asset => asset.id === formData.source)?.currency,
    displayCurrency
  );
  const sourceOptions = getSourceOptions(formData.type, assets, expenseAssets);
  const sourceIneligible = isIneligibleSource(
    formData.source,
    assets,
    sourceOptions
  );

  // An ineligible source (e.g. after switching type) is cleared while
  // rendering rather than in an effect.
  if (sourceIneligible) {
    setFormData(prev => ({ ...prev, source: '' }));
  }

  const isMove = isMoveType(formData.type);

  // An amount of 0 skips the request; moves have no category to suggest.
  const { data: comboSuggestions = [] } = useTransactionSuggestions({
    amount: isMove ? 0 : debouncedAmount,
    type: formData.type,
  });

  const showSuggestions =
    !suggestionsDismissed &&
    formData.amount === debouncedAmount &&
    comboSuggestions.length > 0;

  const handleFieldChange =
    (field: keyof CreateTransactionDTO) =>
    (event: SelectChangeEvent<unknown>) => {
      setFormData(prev => ({ ...prev, [field]: event.target.value }));
    };

  const handleAmountChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, amount: Number(event.target.value) }));
  };

  const handleSuggestionSelect = (
    category: string,
    behavior: string,
    description?: string
  ) => {
    setFormData(prev => ({
      ...prev,
      category: category as ExpenseCategory,
      behavior: behavior as ExpenseBehavior,
      description: description || prev.description,
    }));
    setSuggestionsDismissed(true);
  };

  const handleSave = async () => {
    try {
      await createTransactionMutation.mutateAsync({
        ...formData,
        currency,
        description: formData.description?.trim() || undefined,
      });
      setFormData(DEFAULT_FORM_VALUES);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('[DailySpendContainer] Failed to save transaction', error);
    }
  };

  const handleMoveSave = async (data: Partial<Transaction>) => {
    const saved = await saveTransaction(data);
    if (saved) setFormData(DEFAULT_FORM_VALUES);
    return saved;
  };

  const ExpenseBehaviorOptions: Array<DropdownOption<ExpenseBehavior>> = [
    {
      label: t(`transactions.${ExpenseBehavior.FIXED}`),
      value: ExpenseBehavior.FIXED,
    },
    {
      label: t(`transactions.${ExpenseBehavior.VARIABLE}`),
      value: ExpenseBehavior.VARIABLE,
    },
  ];

  const labelled = (label: string, control: ReactNode) => (
    <Box sx={FieldSx}>
      <Typography variant='caption' color='text.secondary'>
        {label}
      </Typography>
      {control}
    </Box>
  );

  return (
    <WidgetCard title={t('overview.dailySpends')}>
      <Box sx={ColumnsContainerSx}>
        <Box sx={ColumnsSx}>
          <Box sx={FormColumnSx}>
            <Box sx={isMove ? undefined : SelectGridSx}>
              {labelled(
                t('transactions.type'),
                <Select
                  fullWidth
                  value={formData.type}
                  onChange={handleFieldChange('type')}
                >
                  {creatableTypes.map(value => (
                    <MenuItem value={value} key={value}>
                      {t(`transactions.${value}`)}
                    </MenuItem>
                  ))}
                </Select>
              )}
              {!isMove && (
                <>
                  {labelled(
                    t('transactions.category'),
                    <Select
                      fullWidth
                      value={formData.category}
                      onChange={handleFieldChange('category')}
                      renderValue={value => (
                        <Box sx={CategoryValueSx}>
                          <CategoryIcon category={String(value)} />
                          {t(`categories.${value}`)}
                        </Box>
                      )}
                    >
                      {categoryOptions.map(({ value }) => (
                        <MenuItem
                          value={value}
                          key={value}
                          sx={CategoryValueSx}
                        >
                          <CategoryIcon category={value} />
                          {t(`categories.${value}`)}
                        </MenuItem>
                      ))}
                    </Select>
                  )}
                  {labelled(
                    t('transactions.source'),
                    <Select
                      fullWidth
                      value={formData.source}
                      onChange={handleFieldChange('source')}
                      disabled={sourceOptions.length <= 0}
                      displayEmpty
                    >
                      <MenuItem value=''>
                        {sourceOptions.length <= 0
                          ? t('overview.noSourcesAvailable')
                          : t('overview.selectSource')}
                      </MenuItem>
                      {sourceOptions.map(asset => (
                        <MenuItem value={asset.id} key={asset.id}>
                          {asset.name}
                        </MenuItem>
                      ))}
                    </Select>
                  )}
                  {labelled(
                    t('transactions.behavior'),
                    <Select
                      fullWidth
                      value={formData.behavior}
                      onChange={handleFieldChange('behavior')}
                    >
                      {ExpenseBehaviorOptions.map(option => (
                        <MenuItem value={option.value} key={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                  )}
                </>
              )}
            </Box>
            {isMove ? (
              // Same form as the Transactions tab, starting from what is
              // already typed here.
              <TransactionForm
                key={formData.type}
                embedded
                initial={formData}
                assets={assets}
                expenseAssets={expenseAssets}
                onSave={handleMoveSave}
                onCancel={() =>
                  setFormData(prev => ({ ...prev, type: ExpenseType.EXPENSE }))
                }
              />
            ) : (
              <>
                {/* Above the amount so suggestions don't cover it. */}
                {labelled(
                  t('transactions.description'),
                  <TextField
                    fullWidth
                    placeholder={t('transactions.descriptionPlaceholder')}
                    value={formData.description ?? ''}
                    onChange={event =>
                      setFormData(prev => ({
                        ...prev,
                        description: event.target.value,
                      }))
                    }
                    slotProps={{
                      htmlInput: {
                        'aria-label': t('transactions.description'),
                      },
                    }}
                  />
                )}
                {labelled(
                  t('transactions.amount'),
                  <Box sx={AmountFieldContainerSx}>
                    <Box sx={AmountRowSx}>
                      <AmountInput
                        value={formData.amount}
                        currency={currency}
                        onChange={handleAmountChange}
                        sx={{ flex: 1 }}
                      />
                      <Button
                        onClick={handleSave}
                        disabled={
                          createTransactionMutation.isPending ||
                          formData.amount <= 0
                        }
                      >
                        {t('common.save')}
                      </Button>
                    </Box>
                    {showSuggestions && (
                      <Paper sx={SuggestionsDropdownSx} elevation={3}>
                        <List dense disablePadding>
                          {comboSuggestions.map(suggestion => {
                            return (
                              <ListItemButton
                                key={`${suggestion.category}-${suggestion.behavior}`}
                                onClick={() =>
                                  handleSuggestionSelect(
                                    suggestion.category,
                                    suggestion.behavior,
                                    suggestion.description
                                  )
                                }
                                sx={SuggestionItemSx}
                              >
                                <CategoryIcon category={suggestion.category} />
                                <ListItemText
                                  sx={SuggestionTextSx}
                                  primary={`${t(`categories.${suggestion.category}`)} · ${t(`transactions.${suggestion.behavior}`)}`}
                                  secondary={
                                    suggestion.description || undefined
                                  }
                                  slotProps={{
                                    primary: {
                                      variant: 'body2',
                                      fontWeight: 600,
                                    },
                                    secondary: {
                                      variant: 'caption',
                                      sx: TruncatedTextSx,
                                    },
                                  }}
                                />
                                <MoneyText
                                  variant='body2'
                                  amount={debouncedAmount}
                                  type={formData.type}
                                  currency={currency}
                                  sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}
                                />
                              </ListItemButton>
                            );
                          })}
                        </List>
                      </Paper>
                    )}
                  </Box>
                )}
              </>
            )}
          </Box>
          <Box sx={ListColumnSx}>
            <Typography component='h3' variant='h3'>
              {t('overview.transactionList')}
            </Typography>
            <Typography variant='caption' color='text.secondary'>
              {t('overview.today')}
            </Typography>
            {transactions.length === 0 ? (
              <EmptyState />
            ) : (
              <Box sx={TransactionListSx}>
                {transactions.map((transaction, index) => (
                  <Box key={transaction.id || index} sx={TransactionItemSx}>
                    <Typography variant='body1' sx={{ fontWeight: 500 }}>
                      {transactionLabel(transaction, assets, t)}
                    </Typography>
                    <MoneyText
                      amount={displayAmount(
                        transaction,
                        transaction.currency || displayCurrency
                      )}
                      type={transaction.type}
                      currency={transaction.currency}
                    />
                  </Box>
                ))}
              </Box>
            )}
          </Box>
        </Box>
      </Box>
    </WidgetCard>
  );
};

// Styles
// Columns follow the widget's own width, so the divider has to as well.
const SIDE_BY_SIDE = '@container (min-width: 544px)';

const ColumnsContainerSx: SxProps = {
  containerType: 'inline-size',
};

const ColumnsSx: SxProps = {
  display: 'flex',
  flexDirection: 'column',
  gap: 3,
  [SIDE_BY_SIDE]: { flexDirection: 'row' },
};

const FormColumnSx: SxProps = {
  minWidth: 0,
  display: 'flex',
  flexDirection: 'column',
  gap: 1.5,
  [SIDE_BY_SIDE]: { flex: '1 1 0' },
};

// Divider above the list when stacked, beside it when side by side.
const ListColumnSx: SxProps = {
  minWidth: 0,
  borderTop: '1px solid',
  borderColor: 'divider',
  pt: 3,
  display: 'flex',
  flexDirection: 'column',
  [SIDE_BY_SIDE]: {
    flex: '1 1 0',
    borderTop: 0,
    borderLeft: '1px solid',
    borderColor: 'divider',
    pt: 0,
    pl: 3,
  },
};

const SelectGridSx: SxProps = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: 1.5,
};

const FieldSx: SxProps = {
  display: 'flex',
  flexDirection: 'column',
  gap: 0.5,
  minWidth: 0,
};

const AmountRowSx: SxProps = {
  display: 'flex',
  gap: 1,
};

const CategoryValueSx: SxProps = {
  display: 'flex',
  alignItems: 'center',
  gap: 1,
};

const AmountFieldContainerSx: SxProps = {
  position: 'relative',
};

const SuggestionsDropdownSx: SxProps = {
  position: 'absolute',
  top: '100%',
  left: 0,
  right: 0,
  mt: 0.5,
  zIndex: 10,
  maxHeight: 240,
  overflowY: 'auto',
  border: '1px solid',
  borderColor: 'divider',
};

const SuggestionItemSx: SxProps = {
  display: 'flex',
  alignItems: 'center',
  gap: 1,
};

const SuggestionTextSx: SxProps = {
  flex: 1,
  minWidth: 0,
  mr: 1,
};

const TruncatedTextSx: SxProps = {
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
};

const TransactionListSx: SxProps = {
  display: 'flex',
  flexDirection: 'column',
  mt: 1,
  maxHeight: 300,
  overflowY: 'auto',
};

const TransactionItemSx: SxProps = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: 1,
  minHeight: 48,
  borderTop: '1px solid',
  borderColor: 'divider',
};
