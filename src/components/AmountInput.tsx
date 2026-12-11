import { TextField, TextFieldProps } from '@mui/material';
import { ChangeEvent, useState, useEffect, useCallback } from 'react';

import { useBudtrTranslation } from '@/hooks/useI18n';
import { formatAmount, sanitize } from '@/utils/amountFormat';

export const AmountInput = (props?: TextFieldProps) => {
  const { value = '', onChange, ...rest } = props || {};
  const { t } = useBudtrTranslation();

  const [displayValue, setDisplayValue] = useState<string>(
    formatAmount(String(value))
  );

  const handleChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const raw = sanitize(e.target.value);
      const formatted = formatAmount(raw);
      setDisplayValue(formatted);

      if (onChange) {
        const syntheticEvent = {
          ...e,
          target: {
            ...e.target,
            value: raw,
          },
        };
        onChange(syntheticEvent as ChangeEvent<HTMLInputElement>);
      }
    },
    [onChange]
  );

  useEffect(() => {
    setDisplayValue(formatAmount(sanitize(String(value))));
  }, [value]);

  return (
    <TextField
      {...rest}
      onChange={handleChange}
      placeholder={t('transactions.amount')}
      value={displayValue}
      slotProps={{
        ...props?.slotProps,
        htmlInput: {
          inputMode: 'numeric',
          pattern: '[0-9]*',
        },
      }}
    />
  );
};
