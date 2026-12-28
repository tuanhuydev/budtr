import { zodResolver } from '@hookform/resolvers/zod';
import {
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  MenuItem,
  SxProps,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { ReactNode, useEffect, useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

import { FormAmountInput } from '@/components/form/FormAmountInput';
import { FormSelect } from '@/components/form/FormSelect';
import { FormTextField } from '@/components/form/FormTextField';
import { CategoryIcon } from '@/components/ui/CategoryIcon';
import { creatableTypes } from '@/configs/constants';
import { PHONE } from '@/configs/theme';
import { fill } from '@/features/financial-profile/utils/format';
import { useDisplayCurrency } from '@/hooks/useDisplayCurrency';
import { useBudtrTranslation } from '@/hooks/useI18n';
import { formatMoney, normalizeCurrency } from '@/shared/lib/money';
import type { Asset } from '@/types/asset';
import { ExpenseBehavior } from '@/types/common';
import { Transaction, ExpenseCategory, ExpenseType } from '@/types/transaction';
import { getSourceOptions, isIneligibleSource } from '@/utils/assetOptions';
import { fromDateInput, toDateInput } from '@/utils/formDate';
import { checkTransferBalance } from '@/utils/transferBalance';

import { MoveRequirements } from './MoveRequirements';

const assetCurrency = (asset: Asset | undefined, fallback: string) =>
  normalizeCurrency(asset?.currency, fallback);

const buildSchema = (msgs: {
  amountRequired: string;
  sourceRequired: string;
  targetRequired: string;
  sameAssetError: string;
}) =>
  z
    .object({
      type: z.enum(ExpenseType),
      amount: z
        .string()
        .refine(
          v => !Number.isNaN(Number(v)) && Number(v) > 0,
          msgs.amountRequired
        ),
      category: z.enum(ExpenseCategory),
      behavior: z.enum(ExpenseBehavior),
      source: z.string(),
      target: z.string(),
      createdAt: z.string().min(1),
      description: z.string(),
    })
    .superRefine((values, ctx) => {
      if (values.type !== ExpenseType.TRANSFER) {
        return;
      }
      if (!values.source) {
        ctx.addIssue({
          code: 'custom',
          path: ['source'],
          message: msgs.sourceRequired,
        });
      }
      if (!values.target) {
        ctx.addIssue({
          code: 'custom',
          path: ['target'],
          message: msgs.targetRequired,
        });
      } else if (values.target === values.source) {
        ctx.addIssue({
          code: 'custom',
          path: ['target'],
          message: msgs.sameAssetError,
        });
      }
    });

type TransactionFormValues = z.infer<ReturnType<typeof buildSchema>>;

const getDefaultValues = (tx?: Partial<Transaction>): TransactionFormValues => {
  return {
    type: tx?.type ?? ExpenseType.EXPENSE,
    amount: tx?.amount ? String(tx.amount) : '',
    category: tx?.category ?? ExpenseCategory.FOOD,
    behavior: tx?.behavior ?? ExpenseBehavior.FIXED,
    source: tx?.source ?? '',
    target: tx?.target ?? '',
    description: tx?.description ?? '',
    createdAt: toDateInput(tx?.createdAt || undefined),
  };
};

interface TransactionFormProps {
  transaction?: Partial<Transaction>;
  /** Starting values of a new transaction. */
  initial?: Partial<Transaction>;
  /** Inside a narrow container that picks the type itself (Overview). */
  embedded?: boolean;
  assets: Asset[];
  /** Assets an expense can be paid from. */
  expenseAssets: Asset[];
  /** Resolves true when the save succeeded. */
  onSave: (
    data: Partial<Transaction>,
    options?: { keepOpen?: boolean }
  ) => Promise<boolean>;
  onCancel: () => void;
}

const FormField = ({
  htmlFor,
  label,
  children,
}: {
  htmlFor: string;
  label: string;
  children: ReactNode;
}) => (
  <Box>
    <Typography
      component='label'
      htmlFor={htmlFor}
      variant='caption'
      sx={fieldLabelSx}
    >
      {label}
    </Typography>
    {children}
  </Box>
);

export const TransactionForm = ({
  transaction,
  initial,
  embedded = false,
  assets,
  expenseAssets,
  onSave,
  onCancel,
}: TransactionFormProps) => {
  const { t } = useBudtrTranslation();
  const [displayCurrency] = useDisplayCurrency();

  const schema = useMemo(
    () =>
      buildSchema({
        amountRequired: t('transactions.amountRequired'),
        sourceRequired: t('transactions.sourceRequired'),
        targetRequired: t('transactions.targetRequired'),
        sameAssetError: t('transactions.sameAssetError'),
      }),
    [t]
  );

  const [createAnother, setCreateAnother] = useState(false);
  const isEdit = !!transaction;
  const isPhone = useMediaQuery(PHONE.replace('@media ', ''), { noSsr: true });

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    setFocus,
    formState: { isSubmitting },
  } = useForm<TransactionFormValues>({
    resolver: zodResolver(schema),
    defaultValues: getDefaultValues(transaction ?? initial),
  });

  const [type, source, target, amount] = useWatch({
    control,
    name: ['type', 'source', 'target', 'amount'],
  });
  const isTransfer = type === ExpenseType.TRANSFER;
  const sourceAsset = assets.find(asset => asset.id === source);
  // The record is in its source asset's currency; without one, keep what an
  // edited record already has, else the display currency.
  const currency = sourceAsset
    ? assetCurrency(sourceAsset, displayCurrency)
    : normalizeCurrency(transaction?.currency, displayCurrency);

  // Worked out on every render, not in the schema, so it also follows a change
  // of source or a refreshed balance.
  const balanceCheck =
    isTransfer && sourceAsset
      ? checkTransferBalance({
          source: sourceAsset,
          currency,
          amount: Number(amount),
          original: transaction,
        })
      : undefined;
  const exceedsBalance = !!balanceCheck?.exceeds;
  const balanceText = balanceCheck
    ? fill(
        t(
          exceedsBalance
            ? 'transactions.exceedsBalance'
            : 'transactions.availableBalance'
        ),
        { balance: formatMoney(balanceCheck.available, currency) }
      )
    : undefined;

  // Without conversion, money can only move between assets of one currency.
  const targetOptions = useMemo(
    () =>
      assets.filter(
        asset =>
          asset.id !== source &&
          (!sourceAsset || assetCurrency(asset, displayCurrency) === currency)
      ),
    [assets, source, sourceAsset, currency, displayCurrency]
  );

  // Picking a different source can make the chosen target ineligible.
  useEffect(() => {
    if (target && !targetOptions.some(asset => asset.id === target)) {
      setValue('target', '');
    }
  }, [target, targetOptions, setValue]);

  const savedExpenseSource =
    transaction?.type === ExpenseType.EXPENSE ? transaction.source : undefined;
  const sourceOptions = useMemo(
    () => getSourceOptions(type, assets, expenseAssets, savedExpenseSource),
    [type, assets, expenseAssets, savedExpenseSource]
  );

  // Switching to an expense can make the chosen source ineligible. Transfers
  // pick from every asset.
  useEffect(() => {
    if (!isTransfer && isIneligibleSource(source, assets, sourceOptions)) {
      setValue('source', '');
    }
  }, [isTransfer, source, assets, sourceOptions, setValue]);

  const buildPayload = (
    values: TransactionFormValues
  ): Partial<Transaction> => {
    const createdAt = values.createdAt
      ? fromDateInput(values.createdAt, transaction?.createdAt)
      : undefined;

    if (values.type === ExpenseType.TRANSFER) {
      return {
        type: values.type,
        amount: Number(values.amount),
        category: ExpenseCategory.NONE,
        behavior: ExpenseBehavior.VARIABLE,
        source: values.source,
        target: values.target,
        description: values.description,
        currency,
        createdAt,
      };
    }

    return {
      type: values.type,
      amount: Number(values.amount),
      category: values.category,
      behavior: values.behavior,
      source: values.source || undefined,
      description: values.description,
      currency,
      createdAt,
    };
  };

  const onSubmit = async (values: TransactionFormValues) => {
    if (exceedsBalance) {
      setFocus('amount');
      return;
    }
    const keepOpen = createAnother && !isEdit;
    const saved = await onSave(buildPayload(values), { keepOpen });

    // Only clear the form once the save succeeded, so a failed save keeps the
    // user's input.
    if (saved && keepOpen) {
      reset(getDefaultValues());
      setFocus('amount');
    }
  };

  // Side by side above the amount on wider screens; two lines lower down on
  // phones. Moved in the tree, not with CSS, so tab order follows.
  const sourceAndDate = (
    <Box sx={sourceDateSx}>
      {!isTransfer && (
        <Box sx={fieldRowItemSx}>
          <FormField htmlFor='source-field' label={t('transactions.source')}>
            <FormSelect
              id='source-field'
              name='source'
              control={control}
              fullWidth
              disabled={sourceOptions.length <= 0}
            >
              <MenuItem value=''>
                {sourceOptions.length <= 0
                  ? t('overview.noSourcesAvailable')
                  : t('overview.selectSource')}
              </MenuItem>
              {sourceOptions.map(asset => (
                <MenuItem key={asset.id} value={asset.id}>
                  {asset.name}
                </MenuItem>
              ))}
            </FormSelect>
          </FormField>
        </Box>
      )}
      <Box sx={fieldRowItemSx}>
        <FormField htmlFor='date-field' label={t('transactions.date')}>
          <FormTextField
            id='date-field'
            name='createdAt'
            control={control}
            type='date'
            fullWidth
          />
        </FormField>
      </Box>
    </Box>
  );

  const fields = (
    <>
      {!isPhone && sourceAndDate}

      <FormField htmlFor='amount-field' label={t('transactions.amount')}>
        <FormAmountInput
          id='amount-field'
          name='amount'
          control={control}
          currency={currency}
          error={exceedsBalance}
          helperText={balanceText}
          fullWidth
        />
      </FormField>

      {isTransfer ? (
        <Box sx={embedded ? stackedRowSx : transferRowSx}>
          <Box sx={fieldRowItemSx}>
            <FormField
              htmlFor='transfer-source-field'
              label={t('transactions.fromAsset')}
            >
              <FormSelect
                id='transfer-source-field'
                name='source'
                control={control}
                fullWidth
                disabled={assets.length <= 0}
              >
                <MenuItem value=''>
                  {assets.length <= 0
                    ? t('overview.noSourcesAvailable')
                    : t('overview.selectSource')}
                </MenuItem>
                {assets.map(asset => (
                  <MenuItem key={asset.id} value={asset.id}>
                    {asset.name} ({assetCurrency(asset, displayCurrency)})
                  </MenuItem>
                ))}
              </FormSelect>
            </FormField>
          </Box>
          <Box sx={fieldRowItemSx}>
            <FormField
              htmlFor='transfer-target-field'
              label={t('transactions.toAsset')}
            >
              <FormSelect
                id='transfer-target-field'
                name='target'
                control={control}
                fullWidth
                disabled={targetOptions.length <= 0}
                helperText={t('transactions.sameCurrencyHint')}
              >
                <MenuItem value=''>
                  {targetOptions.length <= 0
                    ? t('overview.noSourcesAvailable')
                    : t('transactions.selectTargetAsset')}
                </MenuItem>
                {targetOptions.map(asset => (
                  <MenuItem key={asset.id} value={asset.id}>
                    {asset.name} ({assetCurrency(asset, displayCurrency)})
                  </MenuItem>
                ))}
              </FormSelect>
            </FormField>
          </Box>
        </Box>
      ) : (
        <FormField htmlFor='category-field' label={t('transactions.category')}>
          <FormSelect
            id='category-field'
            name='category'
            control={control}
            fullWidth
          >
            {Object.values(ExpenseCategory)
              .filter(category => category !== ExpenseCategory.NONE)
              .map(category => (
                <MenuItem key={category} value={category}>
                  <Box sx={categoryValueSx}>
                    <CategoryIcon category={category} />
                    {t(`categories.${category}`)}
                  </Box>
                </MenuItem>
              ))}
          </FormSelect>
        </FormField>
      )}

      {isPhone && sourceAndDate}

      <FormField
        htmlFor='description-field'
        label={t('transactions.description')}
      >
        <FormTextField
          id='description-field'
          name='description'
          control={control}
          multiline
          rows={3}
          fullWidth
        />
      </FormField>

      <Box sx={actionButtonsContainerSx}>
        {!isEdit && !embedded && (
          <FormControlLabel
            sx={createAnotherSx}
            control={
              <Checkbox
                size='small'
                checked={createAnother}
                onChange={event => setCreateAnother(event.target.checked)}
              />
            }
            label={t('transactions.createAnother')}
          />
        )}
        <Button type='button' onClick={onCancel} variant='text' color='primary'>
          {t('common.cancel')}
        </Button>
        <Button
          type='submit'
          variant='contained'
          color='primary'
          disabled={isSubmitting}
        >
          {t('common.save')}
        </Button>
      </Box>
    </>
  );

  // An existing transfer stays editable whatever is missing now.
  const isNewTransfer =
    isTransfer && transaction?.type !== ExpenseType.TRANSFER;

  return (
    <Box
      component='form'
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      sx={embedded ? embeddedFormSx : formContainerSx}
    >
      {!embedded && (
        <Box sx={fieldRowSx}>
          <Box sx={fieldRowItemSx}>
            <FormField htmlFor='type-field' label={t('transactions.type')}>
              <FormSelect
                id='type-field'
                name='type'
                control={control}
                fullWidth
              >
                {creatableTypes.map(type => (
                  <MenuItem key={type} value={type}>
                    {t(`transactions.${type}`)}
                  </MenuItem>
                ))}
              </FormSelect>
            </FormField>
          </Box>
          {!isTransfer && (
            <Box sx={fieldRowItemSx}>
              <FormField
                htmlFor='behavior-field'
                label={t('transactions.behavior')}
              >
                <FormSelect
                  id='behavior-field'
                  name='behavior'
                  control={control}
                  fullWidth
                >
                  {Object.values(ExpenseBehavior).map(behavior => (
                    <MenuItem key={behavior} value={behavior}>
                      {t(`transactions.${behavior}`)}
                    </MenuItem>
                  ))}
                </FormSelect>
              </FormField>
            </Box>
          )}
        </Box>
      )}

      {isNewTransfer ? (
        <MoveRequirements assets={assets} onCancel={onCancel}>
          {fields}
        </MoveRequirements>
      ) : (
        fields
      )}
    </Box>
  );
};

const formContainerSx: SxProps = {
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
  mt: 2,
};

const embeddedFormSx: SxProps = {
  display: 'flex',
  flexDirection: 'column',
  gap: 1.5,
};

const categoryValueSx: SxProps = {
  display: 'flex',
  alignItems: 'center',
  gap: 1,
};

// Type and Behavior are short enough to pair at every width.
const fieldRowSx: SxProps = {
  display: 'flex',
  gap: { xs: 1.5, sm: 2 },
};

// Asset names with currencies need the full width on phones.
const transferRowSx: SxProps = {
  display: 'flex',
  flexDirection: { xs: 'column', sm: 'row' },
  gap: 2,
};

const stackedRowSx: SxProps = {
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
};

const sourceDateSx: SxProps = {
  display: 'flex',
  flexDirection: { xs: 'column', sm: 'row' },
  gap: 2,
};

const fieldRowItemSx: SxProps = {
  flex: 1,
  minWidth: 0,
};

const fieldLabelSx: SxProps = {
  display: 'block',
  mb: 0.5,
  fontWeight: 500,
  color: 'text.secondary',
};

const actionButtonsContainerSx: SxProps = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  flexWrap: 'wrap',
  gap: 1,
  // Stays in view while the dialog scrolls.
  position: 'sticky',
  bottom: 0,
  zIndex: 1,
  py: 1,
  mb: -1,
  bgcolor: 'background.paper',
};

const createAnotherSx: SxProps = {
  mr: 1,
  '& .MuiFormControlLabel-label': { fontSize: 13 },
};
