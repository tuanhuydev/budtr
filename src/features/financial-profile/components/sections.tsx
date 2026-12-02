import DeleteIcon from '@mui/icons-material/DeleteOutline';
import {
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  IconButton,
  MenuItem,
  SxProps,
  TextField,
  Typography,
} from '@mui/material';
import {
  Controller,
  useFieldArray,
  UseFormReturn,
  useWatch,
} from 'react-hook-form';

import { useBudtrTranslation } from '@/hooks/useI18n';
import { ExpenseCategory } from '@/types/common';
import type { ProfileSuggestions } from '@/types/financialProfile';

import { formatMoney } from '../utils/format';
import {
  emptyDebt,
  FREQUENCIES,
  INCOME_KINDS,
  newId,
  ProfileFormValues,
  SPENDING_KINDS,
  suggestedIncome,
  suggestedSpending,
} from '../utils/formValues';

import { Field, MoneyField } from './Fields';
import { Suggestion } from './Suggestion';

export interface SectionProps {
  form: UseFormReturn<ProfileFormValues>;
  suggestions?: ProfileSuggestions;
}

const NOT_PLANNABLE = new Set<string>([
  ExpenseCategory.INVESTMENT,
  ExpenseCategory.SALARY,
]);

export const IncomeFields = ({ form, suggestions }: SectionProps) => {
  const { t } = useBudtrTranslation();
  const { control } = form;
  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: 'incomes',
    keyName: 'key',
  });
  const history = suggestions?.incomes ?? [];

  return (
    <Box sx={StackSx}>
      {history.length > 0 && (
        <Suggestion
          onUse={() =>
            replace(
              history.map(income =>
                suggestedIncome(income, t(`categories.${income.category}`))
              )
            )
          }
        >
          {history
            .map(
              income =>
                `${t(`categories.${income.category}`)}: ${formatMoney(income.amount)} (${t(`profile.frequency.${income.frequency}`)})`
            )
            .join('; ')}
        </Suggestion>
      )}
      {fields.map((item, index) => (
        <Box key={item.key} sx={ItemSx}>
          <Box sx={LineSx}>
            <Field
              control={control}
              name={`incomes.${index}.name`}
              label={t('profile.name')}
              sx={GrowSx}
            />
            <IconButton
              aria-label={t('common.delete')}
              onClick={() => remove(index)}
            >
              <DeleteIcon />
            </IconButton>
          </Box>
          <Box sx={LineSx}>
            <MoneyField
              control={control}
              name={`incomes.${index}.amount`}
              label={t('profile.amount')}
              sx={GrowSx}
            />
            <Field
              select
              control={control}
              name={`incomes.${index}.frequency`}
              label={t('profile.frequencyLabel')}
              sx={SelectSx}
            >
              {FREQUENCIES.map(value => (
                <MenuItem key={value} value={value}>
                  {t(`profile.frequency.${value}`)}
                </MenuItem>
              ))}
            </Field>
            <Field
              select
              control={control}
              name={`incomes.${index}.kind`}
              label={t('profile.incomeKindLabel')}
              sx={SelectSx}
            >
              {INCOME_KINDS.map(value => (
                <MenuItem key={value} value={value}>
                  {t(`profile.incomeKind.${value}`)}
                </MenuItem>
              ))}
            </Field>
          </Box>
          <Controller
            control={control}
            name={`incomes.${index}.stable`}
            render={({ field }) => (
              <FormControlLabel
                label={t('profile.stable')}
                control={
                  <Checkbox
                    checked={field.value}
                    onChange={e => field.onChange(e.target.checked)}
                  />
                }
              />
            )}
          />
        </Box>
      ))}
      <Button
        variant='text'
        type='button'
        sx={AddSx}
        onClick={() =>
          append({
            id: newId(),
            name: '',
            amount: '',
            frequency: 'monthly',
            kind: 'salary',
            stable: true,
          })
        }
      >
        {t('profile.addIncome')}
      </Button>
    </Box>
  );
};

export const TargetFields = ({ form, suggestions }: SectionProps) => {
  const { t } = useBudtrTranslation();
  const { control, setValue } = form;
  const history = suggestions?.targetAnnualSpend;

  return (
    <Box sx={StackSx}>
      {history && (
        <Suggestion
          onUse={() =>
            setValue('targetAnnualSpend', String(history.suggested), {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
        >
          {t('profile.lastYearSpend')}: {formatMoney(history.suggested)} (
          {t('profile.median')} {formatMoney(history.median)},{' '}
          {t('profile.average')} {formatMoney(history.mean)})
        </Suggestion>
      )}
      <Box sx={LineSx}>
        <MoneyField
          control={control}
          name='targetAnnualSpend'
          label={t('profile.targetAnnualSpend')}
          sx={GrowSx}
        />
        <Field
          control={control}
          name='withdrawalRatePct'
          label={t('profile.withdrawalRate')}
          slotProps={{ htmlInput: { inputMode: 'decimal' } }}
          sx={SelectSx}
        />
      </Box>
    </Box>
  );
};

export const SpendingFields = ({ form, suggestions }: SectionProps) => {
  const { t } = useBudtrTranslation();
  const { control, getValues } = form;
  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: 'plannedSpending',
    keyName: 'key',
  });
  const lines = useWatch({ control, name: 'plannedSpending' });
  const used = new Set(lines.map(line => line.category));
  const unused = Object.values(ExpenseCategory).filter(
    category => !NOT_PLANNABLE.has(category) && !used.has(category)
  );
  const history = suggestions?.plannedSpending ?? [];
  const averageOf = (category: string) =>
    history.find(line => line.category === category)?.mean;

  return (
    <Box sx={StackSx}>
      {history.length > 0 && (
        <Suggestion
          onUse={() =>
            replace(
              suggestedSpending(suggestions!, getValues('plannedSpending'))
            )
          }
        >
          {t('profile.spendingFromHistory')}
        </Suggestion>
      )}
      {fields.map((item, index) => {
        const average = averageOf(item.category);
        return (
          <Box key={item.key} sx={LineSx}>
            <Typography variant='body2' sx={CategorySx}>
              {t(`categories.${item.category}`)}
            </Typography>
            <MoneyField
              control={control}
              name={`plannedSpending.${index}.monthlyAmount`}
              label={t('profile.perMonth')}
              helperText={
                average === undefined
                  ? undefined
                  : `${t('profile.average')} ${formatMoney(average)}`
              }
              sx={GrowSx}
            />
            <Field
              select
              control={control}
              name={`plannedSpending.${index}.kind`}
              label={t('profile.spendingKindLabel')}
              sx={SelectSx}
            >
              {SPENDING_KINDS.map(value => (
                <MenuItem key={value} value={value}>
                  {t(`profile.spendingKind.${value}`)}
                </MenuItem>
              ))}
            </Field>
            <IconButton
              aria-label={t('common.delete')}
              onClick={() => remove(index)}
            >
              <DeleteIcon />
            </IconButton>
          </Box>
        );
      })}
      {unused.length > 0 && (
        <TextField
          select
          label={t('profile.addCategory')}
          value=''
          onChange={event =>
            append({
              category: event.target.value,
              monthlyAmount: '',
              kind: 'discretionary',
            })
          }
        >
          {unused.map(category => (
            <MenuItem key={category} value={category}>
              {t(`categories.${category}`)}
            </MenuItem>
          ))}
        </TextField>
      )}
    </Box>
  );
};

export const DebtFields = ({ form }: SectionProps) => {
  const { t } = useBudtrTranslation();
  const { control, getValues } = form;
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'debts',
    keyName: 'key',
  });
  const state = useWatch({ control, name: 'debtState' });

  return (
    <Box sx={StackSx}>
      <Controller
        control={control}
        name='debtState'
        render={({ field }) => (
          <TextField
            {...field}
            select
            label={t('profile.debtStateLabel')}
            onChange={event => {
              field.onChange(event);
              if (event.target.value === 'some' && !getValues('debts').length) {
                append(emptyDebt());
              }
            }}
          >
            {['unknown', 'none', 'some'].map(value => (
              <MenuItem key={value} value={value}>
                {t(`profile.debtState.${value}`)}
              </MenuItem>
            ))}
          </TextField>
        )}
      />
      {state === 'some' &&
        fields.map((item, index) => (
          <Box key={item.key} sx={ItemSx}>
            <Box sx={LineSx}>
              <Field
                control={control}
                name={`debts.${index}.name`}
                label={t('profile.name')}
                sx={GrowSx}
              />
              <IconButton
                aria-label={t('common.delete')}
                onClick={() => remove(index)}
              >
                <DeleteIcon />
              </IconButton>
            </Box>
            <Box sx={LineSx}>
              <MoneyField
                control={control}
                name={`debts.${index}.balance`}
                label={t('profile.balance')}
                sx={GrowSx}
              />
              <Field
                control={control}
                name={`debts.${index}.annualRatePct`}
                label={t('profile.annualRate')}
                slotProps={{ htmlInput: { inputMode: 'decimal' } }}
                sx={SelectSx}
              />
              <MoneyField
                control={control}
                name={`debts.${index}.minMonthlyPayment`}
                label={t('profile.minPayment')}
                sx={SelectSx}
              />
            </Box>
          </Box>
        ))}
      {state === 'some' && (
        <Button
          variant='text'
          type='button'
          sx={AddSx}
          onClick={() => append(emptyDebt())}
        >
          {t('profile.addDebt')}
        </Button>
      )}
    </Box>
  );
};

export const FoundationFields = ({ form, suggestions }: SectionProps) => {
  const { t } = useBudtrTranslation();
  const { control } = form;
  const assets = suggestions?.assets ?? [];

  return (
    <Box sx={StackSx}>
      <Box>
        <Typography variant='body2' sx={{ fontWeight: 600 }}>
          {t('profile.fundAssets')}
        </Typography>
        <Typography variant='caption' color='text.secondary'>
          {assets.length ? t('profile.fundHint') : t('profile.noFundAssets')}
        </Typography>
      </Box>
      <Controller
        control={control}
        name='fundIds'
        render={({ field }) => (
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            {assets.map(asset => (
              <FormControlLabel
                key={asset.id}
                label={
                  <Typography variant='body2'>
                    {asset.name} · {t(`assets.type.${asset.type}`)} ·{' '}
                    {formatMoney(asset.currentBalance)}
                    {asset.type === 'BANK'
                      ? ` · ${t('profile.needsKind')}`
                      : ''}
                  </Typography>
                }
                control={
                  <Checkbox
                    checked={!!field.value?.includes(asset.id)}
                    onChange={event => {
                      const others = (field.value ?? []).filter(
                        id => id !== asset.id
                      );
                      field.onChange(
                        event.target.checked ? [...others, asset.id] : others
                      );
                    }}
                  />
                }
              />
            ))}
          </Box>
        )}
      />
      <Field
        select
        control={control}
        name='insurance'
        label={t('profile.healthInsurance')}
      >
        {['unknown', 'yes', 'no'].map(value => (
          <MenuItem key={value} value={value}>
            {t(`profile.insurance.${value}`)}
          </MenuItem>
        ))}
      </Field>
    </Box>
  );
};

export const ThresholdField = ({ form }: SectionProps) => {
  const { t } = useBudtrTranslation();

  return (
    <Field
      control={form.control}
      name='highInterestPct'
      label={t('profile.highInterestThreshold')}
      slotProps={{ htmlInput: { inputMode: 'decimal' } }}
    />
  );
};

// Styles
const StackSx: SxProps = { display: 'flex', flexDirection: 'column', gap: 2 };
const ItemSx: SxProps = {
  ...StackSx,
  gap: 1,
  pb: 1,
  borderBottom: '1px solid',
  borderColor: 'divider',
};
const LineSx: SxProps = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'flex-start',
  gap: 1,
};
const GrowSx: SxProps = { flex: '1 1 160px' };
const SelectSx: SxProps = { flex: '1 1 130px' };
const CategorySx: SxProps = { flex: '0 0 120px', pt: 1.5 };
const AddSx: SxProps = { alignSelf: 'flex-start' };
