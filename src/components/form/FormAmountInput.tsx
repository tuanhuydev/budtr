import { TextFieldProps } from '@mui/material';
import {
  Controller,
  Control,
  FieldValues,
  Path,
  RegisterOptions,
} from 'react-hook-form';

import { AmountInput } from '@/components/AmountInput';

type FormAmountInputProps<T extends FieldValues> = Omit<
  TextFieldProps,
  'name' | 'value' | 'onChange' | 'onBlur'
> & {
  /** ISO code; decimals follow its minor unit. */
  currency?: string;
  name: Path<T>;
  control: Control<T>;
  rules?: RegisterOptions<T, Path<T>>;
};

export const FormAmountInput = <T extends FieldValues>({
  name,
  control,
  rules,
  helperText,
  error,
  ...rest
}: FormAmountInputProps<T>) => (
  <Controller
    name={name}
    control={control}
    rules={rules}
    render={({ field, fieldState }) => (
      <AmountInput
        {...rest}
        value={field.value ?? ''}
        onChange={e => field.onChange(e.target.value)}
        onBlur={field.onBlur}
        inputRef={field.ref}
        error={!!fieldState.error || error}
        helperText={fieldState.error?.message ?? helperText}
      />
    )}
  />
);
