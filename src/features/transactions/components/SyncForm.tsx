import { zodResolver } from '@hookform/resolvers/zod';
import { Box, MenuItem, SxProps, Typography } from '@mui/material';
import { useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

import { FormActions } from '@/components/form/FormActions';
import { FormAmountInput } from '@/components/form/FormAmountInput';
import { FormField } from '@/components/form/FormField';
import { FormSelect } from '@/components/form/FormSelect';
import { FormTextField } from '@/components/form/FormTextField';
import { tabularNums } from '@/configs/theme';
import { useDisplayCurrency } from '@/hooks/useDisplayCurrency';
import { useBudtrTranslation } from '@/hooks/useI18n';
import { formatMoney, normalizeCurrency } from '@/shared/lib/money';
import type { Asset } from '@/types/asset';
import { ExpenseType } from '@/types/common';
import type { Transaction } from '@/types/transaction';
import { balanceDifference, displayAmount } from '@/utils/syncBalance';
import { formatTransactionAmount } from '@/utils/transactionFormatter';

import { MoveRequirements } from './MoveRequirements';

interface SyncFormProps {
  /** A saved sync: everything but its description is read-only. */
  transaction?: Partial<Transaction>;
  /** Starting values of a new sync. */
  initial?: Partial<Transaction>;
  assets: Asset[];
  onSave: (data: Partial<Transaction>) => Promise<boolean>;
  onCancel: () => void;
}

/** Sets an asset to its real balance; the API works out the difference. */
export const SyncForm = (props: SyncFormProps) =>
  props.transaction ? (
    <SavedSyncForm {...props} transaction={props.transaction} />
  ) : (
    <MoveRequirements
      type={ExpenseType.SYNC}
      assets={props.assets}
      onCancel={props.onCancel}
    >
      <NewSyncForm {...props} />
    </MoveRequirements>
  );

/** Label and value rows for what the user cannot type. */
const Facts = ({ rows }: { rows: Array<[label: string, value: string]> }) => (
  <Box component='dl' sx={factsSx}>
    {rows.map(([label, value]) => (
      <Box key={label} sx={factRowSx}>
        <Typography component='dt' variant='body2' color='text.secondary'>
          {label}
        </Typography>
        <Typography component='dd' variant='body2' sx={factValueSx}>
          {value}
        </Typography>
      </Box>
    ))}
  </Box>
);

const NewSyncForm = ({ initial, assets, onSave, onCancel }: SyncFormProps) => {
  const { t } = useBudtrTranslation();
  const [displayCurrency] = useDisplayCurrency();

  const schema = useMemo(
    () =>
      z.object({
        source: z.string().min(1, t('transactions.sourceRequired')),
        // An empty field is not a balance of 0.
        balance: z
          .string()
          .refine(
            v => v.trim() !== '' && Number(v) >= 0,
            t('transactions.newBalanceRequired')
          ),
        description: z.string(),
      }),
    [t]
  );
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      source: initial?.source ?? '',
      balance: '',
      description: initial?.description ?? '',
    },
  });
  const [source, balance] = useWatch({ control, name: ['source', 'balance'] });

  const asset = assets.find(item => item.id === source);
  const currency = normalizeCurrency(asset?.currency, displayCurrency);
  const difference =
    asset && balance !== ''
      ? formatTransactionAmount(
          balanceDifference(asset.currentBalance, Number(balance), currency),
          ExpenseType.SYNC,
          currency
        ).displayText
      : '—';

  return (
    <Box
      component='form'
      noValidate
      onSubmit={handleSubmit(async values => {
        await onSave({
          type: ExpenseType.SYNC,
          source: values.source,
          balanceAfter: Number(values.balance),
          description: values.description,
        });
      })}
      sx={formSx}
    >
      <FormField htmlFor='sync-source-field' label={t('transactions.source')}>
        <FormSelect
          id='sync-source-field'
          name='source'
          control={control}
          fullWidth
        >
          <MenuItem value=''>{t('overview.selectSource')}</MenuItem>
          {assets.map(item => (
            <MenuItem key={item.id} value={item.id}>
              {item.name} ({normalizeCurrency(item.currency, displayCurrency)})
            </MenuItem>
          ))}
        </FormSelect>
      </FormField>
      <Facts
        rows={[
          [
            t('assets.currentBalance'),
            asset ? formatMoney(asset.currentBalance, currency) : '—',
          ],
        ]}
      />
      <FormField
        htmlFor='sync-balance-field'
        label={t('transactions.newBalance')}
      >
        <FormAmountInput
          id='sync-balance-field'
          name='balance'
          control={control}
          currency={currency}
          fullWidth
        />
      </FormField>
      <Box aria-live='polite'>
        <Facts rows={[[t('transactions.difference'), difference]]} />
      </Box>
      <FormField
        htmlFor='sync-description-field'
        label={t('transactions.description')}
      >
        <FormTextField
          id='sync-description-field'
          name='description'
          control={control}
          multiline
          rows={2}
          fullWidth
        />
      </FormField>
      <FormActions submitting={isSubmitting} onCancel={onCancel} />
    </Box>
  );
};

const SavedSyncForm = ({
  transaction,
  assets,
  onSave,
  onCancel,
}: SyncFormProps & { transaction: Partial<Transaction> }) => {
  const { t, i18n } = useBudtrTranslation();
  const [displayCurrency] = useDisplayCurrency();
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm({
    defaultValues: { description: transaction.description ?? '' },
  });

  const currency = normalizeCurrency(transaction.currency, displayCurrency);
  const money = (value?: number) =>
    value === undefined ? '—' : formatMoney(value, currency);
  const amount = displayAmount(
    { ...transaction, type: ExpenseType.SYNC, amount: transaction.amount ?? 0 },
    currency
  );

  return (
    <Box
      component='form'
      noValidate
      onSubmit={handleSubmit(async ({ description }) => {
        await onSave({ type: ExpenseType.SYNC, description });
      })}
      sx={formSx}
    >
      <Facts
        rows={[
          [
            t('transactions.source'),
            assets.find(asset => asset.id === transaction.source)?.name ??
              t('transactions.unknownAsset'),
          ],
          [
            t('transactions.date'),
            transaction.createdAt
              ? new Date(transaction.createdAt).toLocaleDateString(
                  i18n?.language ?? 'en'
                )
              : '—',
          ],
          [t('transactions.balanceBefore'), money(transaction.balanceBefore)],
          [t('transactions.newBalance'), money(transaction.balanceAfter)],
          [
            t('transactions.difference'),
            formatTransactionAmount(amount, ExpenseType.SYNC, currency)
              .displayText,
          ],
        ]}
      />
      <FormField
        htmlFor='sync-description-field'
        label={t('transactions.description')}
      >
        <FormTextField
          id='sync-description-field'
          name='description'
          control={control}
          multiline
          rows={3}
          fullWidth
        />
      </FormField>
      <FormActions submitting={isSubmitting} onCancel={onCancel} />
    </Box>
  );
};

const formSx: SxProps = {
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
};

const factsSx: SxProps = {
  m: 0,
  px: 1.5,
  py: 1,
  borderRadius: 1,
  bgcolor: 'action.hover',
};

const factRowSx: SxProps = {
  display: 'flex',
  justifyContent: 'space-between',
  gap: 2,
  py: 0.5,
};

const factValueSx: SxProps = {
  m: 0,
  minWidth: 0,
  textAlign: 'right',
  overflowWrap: 'anywhere',
  fontWeight: 600,
  ...tabularNums,
};
