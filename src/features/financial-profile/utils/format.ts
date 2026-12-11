import { formatMoney as formatCurrency } from '@/shared/lib/money';

/**
 * The financial profile is VND-only by design: mfex-api derives all of its
 * figures from VND assets and transactions (see CURRENCY there).
 */
export const PROFILE_CURRENCY = 'VND';

/** Profile figures are VND; pass `currency` for a record in its own currency. */
export const formatMoney = (
  value: number | null,
  currency: string = PROFILE_CURRENCY
) => (value === null ? '—' : formatCurrency(value, currency));

export const formatMonths = (value: number) =>
  value.toLocaleString(undefined, { maximumFractionDigits: 1 });

/** Fills `{name}` placeholders; the shared t() only takes a key. */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ''));
