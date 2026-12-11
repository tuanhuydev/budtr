import { TextField, TextFieldProps } from '@mui/material';
import { ChangeEvent, useEffect, useRef, useState } from 'react';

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

/** The amount rounded to the currency's decimals, or null if it already fits. */
const roundedAmount = (text: string, code: string): string | null => {
  if (!text || parseAmount(text, code) !== null) return null;
  return String(fromMinor(toMinor(Number(text), code), code));
};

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
  // The parent's onChange, read by effects and handlers without re-subscribing.
  const onChangeRef = useRef(onChange);
  const valueRef = useRef(value);
  useEffect(() => {
    onChangeRef.current = onChange;
    valueRef.current = value;
  });

  const emit = (e: ChangeEvent<HTMLInputElement>, canonical: string) => {
    onChange?.({
      ...e,
      target: { ...e.target, value: canonical },
    } as ChangeEvent<HTMLInputElement>);
  };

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

  // Follow outside changes (reset, edit another record) by adjusting state
  // while rendering, never clobbering what is being typed, e.g. "12." whose
  // number is still 12. A currency with fewer decimals can leave too many in
  // the value: show it rounded (the effect below reports the rounded value).
  const [synced, setSynced] = useState({ value, code });
  if (synced.value !== value || synced.code !== code) {
    setSynced({ value, code });
    const external = String(value);
    if (synced.value !== value) {
      const shown = sanitizeAmount(displayValue, code) ?? '';
      if (Number(shown || 0) !== Number(external || 0)) {
        setDisplayValue(formatAmount(parseAmount(external, code) ?? external));
      }
    }
    if (synced.code !== code && roundedAmount(String(value ?? ''), code)) {
      setDisplayValue(
        formatAmount(roundedAmount(String(value ?? ''), code) as string)
      );
    }
  }

  // Report the rounded value to the parent (an external system: form state).
  useEffect(() => {
    const rounded = roundedAmount(String(valueRef.current ?? ''), code);
    if (rounded === null) return;
    onChangeRef.current?.({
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
