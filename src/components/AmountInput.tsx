import { TextField, TextFieldProps } from '@mui/material';
import { ChangeEvent, useCallback, useEffect, useRef, useState } from 'react';

import { useDisplayCurrency } from '@/hooks/useDisplayCurrency';
import { useBudtrTranslation } from '@/hooks/useI18n';
import {
  currencyExponent,
  fromMinor,
  normalizeCurrency,
  toMinor,
} from '@/shared/lib/money';
import {
  formatAmount,
  parseAmount,
  sanitizeAmount,
} from '@/utils/amountFormat';

export type AmountInputProps = TextFieldProps & {
  /** ISO code; decimals follow its minor unit. Defaults to the display currency. */
  currency?: string;
};

const PASTE_TYPES = [
  'insertFromPaste',
  'insertFromDrop',
  'insertReplacementText',
];

/** Emits the canonical amount string ("1234.5") through a change event. */
export const AmountInput = (props?: AmountInputProps) => {
  const { value = '', onChange, currency, ...rest } = props || {};
  const { t, i18n } = useBudtrTranslation();
  const [displayCurrency] = useDisplayCurrency();
  const code = normalizeCurrency(currency, displayCurrency);
  const exponent = currencyExponent(code);
  const language = i18n?.language ?? 'en';

  const [displayValue, setDisplayValue] = useState<string>(
    formatAmount(String(value))
  );
  const latest = useRef({ onChange, value });
  latest.current = { onChange, value };

  const emit = useCallback(
    (e: ChangeEvent<HTMLInputElement>, canonical: string) => {
      latest.current.onChange?.({
        ...e,
        target: { ...e.target, value: canonical },
      } as ChangeEvent<HTMLInputElement>);
    },
    []
  );

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const inputType = (e.nativeEvent as InputEvent | undefined)?.inputType;
    const text = e.target.value;
    const canonical =
      inputType && PASTE_TYPES.includes(inputType)
        ? parseAmount(text, code, language)
        : sanitizeAmount(text, code);
    // More decimals than the currency has: keep what was there.
    if (canonical === null) return;
    setDisplayValue(formatAmount(canonical));
    emit(e, canonical);
  };

  // Follow outside changes (reset, edit another record), but never clobber
  // what is being typed, e.g. "12." whose number is still 12.
  useEffect(() => {
    const external = String(value);
    const shown = sanitizeAmount(displayValue, code) ?? '';
    if (Number(shown || 0) !== Number(external || 0)) {
      setDisplayValue(formatAmount(parseAmount(external, code) ?? external));
    }
  }, [value]);

  // A currency with fewer decimals can leave too many in the value: round it.
  useEffect(() => {
    const current = latest.current.value;
    const text = String(current ?? '');
    if (!text || parseAmount(text, code) !== null) return;
    const rounded = String(fromMinor(toMinor(Number(text), code), code));
    setDisplayValue(formatAmount(rounded));
    latest.current.onChange?.({
      target: { value: rounded },
    } as ChangeEvent<HTMLInputElement>);
  }, [code]);

  return (
    <TextField
      {...rest}
      onChange={handleChange}
      placeholder={t('transactions.amount')}
      value={displayValue}
      slotProps={{
        ...props?.slotProps,
        htmlInput: {
          inputMode: exponent > 0 ? 'decimal' : 'numeric',
          pattern: '[0-9.,]*',
        },
      }}
    />
  );
};
