import { TextField, TextFieldProps } from '@mui/material';
import { ReactNode } from 'react';
import { Control, Controller, FieldPath } from 'react-hook-form';

import { AmountInput } from '@/components/AmountInput';
import { useBudtrTranslation } from '@/hooks/useI18n';

import type { ProfileFormValues } from '../utils/formValues';

type FieldProps = Omit<TextFieldProps, 'name' | 'value' | 'onChange'> & {
  control: Control<ProfileFormValues>;
  name: FieldPath<ProfileFormValues>;
  children?: ReactNode;
};

/** A text or select field whose zod message is a translation key. */
export const Field = ({ control, name, helperText, ...rest }: FieldProps) => {
  const { t } = useBudtrTranslation();

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <TextField
          {...rest}
          {...field}
          value={field.value ?? ''}
          error={!!fieldState.error}
          helperText={
            fieldState.error?.message
              ? t(`profile.errors.${fieldState.error.message}`)
              : helperText
          }
        />
      )}
    />
  );
};

export const MoneyField = ({
  control,
  name,
  helperText,
  ...rest
}: FieldProps) => {
  const { t } = useBudtrTranslation();

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <AmountInput
          {...rest}
          inputRef={field.ref}
          value={(field.value as string) ?? ''}
          onChange={event => field.onChange(event.target.value)}
          onBlur={field.onBlur}
          error={!!fieldState.error}
          helperText={
            fieldState.error?.message
              ? t(`profile.errors.${fieldState.error.message}`)
              : helperText
          }
        />
      )}
    />
  );
};
