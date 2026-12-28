import { zodResolver } from '@hookform/resolvers/zod';
import { Box, Button, FormControlLabel, MenuItem, Switch } from '@mui/material';
import { ReactNode, useEffect, useMemo, useRef } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

import { FormAmountInput } from '@/components/form/FormAmountInput';
import { FormSelect } from '@/components/form/FormSelect';
import { FormTextField } from '@/components/form/FormTextField';
import { useDisplayCurrency } from '@/hooks/useDisplayCurrency';
import { useBudtrTranslation } from '@/hooks/useI18n';
import { SUPPORTED_CURRENCIES, normalizeCurrency } from '@/shared/lib/money';
import {
  ASSET_GROUPS,
  ASSET_SUBTYPES,
  Asset,
  AssetGroup,
  AssetType,
} from '@/types/asset';
import { isValidBalance } from '@/utils/assetBalance';
import {
  isExpensableByDefault,
  joinAssetType,
  needsSubType,
  splitAssetType,
} from '@/utils/assetType';

const getDefaultValues = (
  asset: Asset | null | undefined,
  fallback: string
) => ({
  name: asset?.name ?? '',
  ...splitAssetType(asset?.type),
  currentBalance: asset ? String(asset.currentBalance) : '',
  currency: normalizeCurrency(asset?.currency, fallback),
  expensable: asset ? (asset.expensable ?? true) : false,
});

const buildSchema = (
  msgs: {
    nameRequired: string;
    typeRequired: string;
    balanceInvalid: string;
  },
  /** Group of the asset being edited, which may stay unclassified. */
  legacyGroup: string,
  /** The asset being edited, whose negative balance may stay as it is. */
  asset?: Asset | null
) =>
  z
    .object({
      name: z.string().min(1, msgs.nameRequired),
      group: z
        .string()
        .refine(
          v => Object.values(AssetType).includes(v as AssetType),
          msgs.typeRequired
        ),
      subType: z.string(),
      currentBalance: z.string(),
      currency: z.string(),
      expensable: z.boolean(),
    })
    .superRefine(({ group, subType, currentBalance, currency }, ctx) => {
      if (!isValidBalance(currentBalance, currency, asset)) {
        ctx.addIssue({
          code: 'custom',
          path: ['currentBalance'],
          message: msgs.balanceInvalid,
        });
      }
      if (needsSubType(group) && !subType && group !== legacyGroup) {
        ctx.addIssue({
          code: 'custom',
          path: ['subType'],
          message: msgs.typeRequired,
        });
      }
    });

type AssetFormValues = z.infer<ReturnType<typeof buildSchema>>;

export type AssetSaveData = {
  name: string;
  type: AssetType;
  currentBalance: number;
  currency: string;
  expensable: boolean;
};

interface AssetFormProps {
  asset?: Asset | null;
  /** Save stays disabled until this settles. */
  onSave: (data: AssetSaveData) => Promise<void>;
  onCancel: () => void;
  /** Extra fields shown above the buttons, given the type picked so far. */
  extra?: (type: AssetType) => ReactNode;
}

export const AssetForm = ({
  asset,
  onSave,
  onCancel,
  extra,
}: AssetFormProps) => {
  const { t } = useBudtrTranslation();
  const [displayCurrency] = useDisplayCurrency();

  const initial = splitAssetType(asset?.type);
  const legacyGroup = initial.subType ? '' : initial.group;

  const schema = useMemo(
    () =>
      buildSchema(
        {
          nameRequired: t('assets.nameRequired'),
          typeRequired: t('assets.typeRequired'),
          balanceInvalid: t('assets.currentBalanceInvalid'),
        },
        legacyGroup,
        asset
      ),
    [t, legacyGroup, asset]
  );

  const {
    control,
    handleSubmit,
    setValue,
    formState: { isSubmitting },
  } = useForm<AssetFormValues>({
    resolver: zodResolver(schema),
    defaultValues: getDefaultValues(asset, displayCurrency),
  });

  // A new asset follows its type's default until the user flips the switch.
  const expensableTouched = useRef(false);
  const group = useWatch({ control, name: 'group' });
  const subType = useWatch({ control, name: 'subType' });
  const currency = useWatch({ control, name: 'currency' });
  const currencyOptions = useMemo(
    () => [...new Set<string>([...SUPPORTED_CURRENCIES, currency])],
    [currency]
  );
  const type = joinAssetType(group, subType);
  const subTypes = ASSET_SUBTYPES[group as AssetGroup] ?? [];

  useEffect(() => {
    if (!asset && !expensableTouched.current) {
      setValue('expensable', isExpensableByDefault(type));
    }
  }, [asset, type, setValue]);

  const onSubmit = async (values: AssetFormValues) => {
    await onSave({
      name: values.name.trim(),
      type: joinAssetType(values.group, values.subType),
      currentBalance: Number(values.currentBalance),
      currency: values.currency,
      expensable: values.expensable,
    });
  };

  return (
    <Box
      component='form'
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}
    >
      <FormTextField
        name='name'
        control={control}
        label={t('assets.assetName')}
        variant='outlined'
        fullWidth
      />
      <FormSelect name='group' control={control} label={t('assets.assetType')}>
        {ASSET_GROUPS.map(value => (
          <MenuItem
            key={value}
            value={value}
            onClick={() => {
              if (value !== group) setValue('subType', '');
            }}
          >
            {t(`assets.type.${value}`)}
          </MenuItem>
        ))}
      </FormSelect>
      {subTypes.length > 0 && (
        <FormSelect
          name='subType'
          control={control}
          label={t('assets.subType')}
        >
          {subTypes.map(value => (
            <MenuItem key={value} value={value}>
              {t(`assets.type.${value}`)}
            </MenuItem>
          ))}
        </FormSelect>
      )}
      <Box sx={{ display: 'flex', gap: 2 }}>
        <FormAmountInput
          name='currentBalance'
          control={control}
          currency={currency}
          label={t('assets.currentBalance')}
          sx={{ flex: 1 }}
        />
        {/* Fixed once created: the balance is in this currency. */}
        <FormSelect
          name='currency'
          control={control}
          label={t('assets.currency')}
          disabled={!!asset}
          sx={{ width: 110 }}
        >
          {currencyOptions.map(code => (
            <MenuItem key={code} value={code}>
              {code}
            </MenuItem>
          ))}
        </FormSelect>
      </Box>
      <Controller
        name='expensable'
        control={control}
        render={({ field }) => (
          <FormControlLabel
            label={t('assets.expensable')}
            control={
              <Switch
                checked={field.value}
                onChange={event => {
                  expensableTouched.current = true;
                  field.onChange(event.target.checked);
                }}
              />
            }
          />
        )}
      />
      {extra?.(type)}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 1 }}>
        <Button variant='text' color='primary' type='button' onClick={onCancel}>
          {t('common.cancel')}
        </Button>
        <Button type='submit' variant='contained' disabled={isSubmitting}>
          {t('common.save')}
        </Button>
      </Box>
    </Box>
  );
};
