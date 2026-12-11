/**
 * Money helpers. Amounts are summed as integers in the currency's minor unit
 * (cents, dong, fils...) so 0.1 + 0.2 is exactly 0.3. Different currencies are
 * never added together: aggregates are grouped per currency (no FX).
 */

export const DEFAULT_CURRENCY = 'VND';

/** Offered for the display currency and new assets (ISO 4217). */
export const SUPPORTED_CURRENCIES = [
  'VND',
  'USD',
  'EUR',
  'GBP',
  'JPY',
  'KRW',
  'CNY',
  'SGD',
  'THB',
  'AUD',
  'CAD',
  'CHF',
  'KWD',
] as const;

const exponentCache = new Map<string, number>();

/** Upper-cases a code; anything that is not a valid ISO code becomes `fallback`. */
export const normalizeCurrency = (
  code: string | null | undefined,
  fallback: string = DEFAULT_CURRENCY
): string => {
  const upper = (code ?? '').trim().toUpperCase();
  return /^[A-Z]{3}$/.test(upper) ? upper : fallback;
};

/** Decimal places of the minor unit: VND/JPY 0, USD/EUR 2, KWD 3. */
export const currencyExponent = (code: string): number => {
  const currency = normalizeCurrency(code);
  const cached = exponentCache.get(currency);
  if (cached !== undefined) return cached;
  let exponent = 2;
  try {
    exponent = new Intl.NumberFormat('en', {
      style: 'currency',
      currency,
    }).resolvedOptions().maximumFractionDigits as number;
  } catch {
    // Unknown to this runtime: assume the common 2.
  }
  exponentCache.set(currency, exponent);
  return exponent;
};

/** Amount in major units -> integer minor units (rounded half away from zero). */
export const toMinor = (amount: number, code: string): number => {
  if (!Number.isFinite(amount)) return 0;
  const scaled = amount * 10 ** currencyExponent(code);
  // toPrecision drops binary noise such as 1.005 * 100 = 100.49999999999999.
  return Math.round(Number(scaled.toPrecision(15))) || 0;
};

export const fromMinor = (minor: number, code: string): number =>
  minor / 10 ** currencyExponent(code);

/** Exact sum of major-unit amounts of one currency, in minor units. */
export const sumMinor = (amounts: readonly number[], code: string): number =>
  amounts.reduce((sum, amount) => sum + toMinor(amount, code), 0);

/** Locale formatting with the right symbol and decimals for `code`. */
export const formatMoney = (
  amount: number,
  code: string,
  locale?: string
): string => {
  const currency = normalizeCurrency(code);
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
    }).format(amount);
  } catch {
    return `${amount.toLocaleString(locale)} ${currency}`;
  }
};

export const formatMinor = (
  minor: number,
  code: string,
  locale?: string
): string => formatMoney(fromMinor(minor, code), code, locale);

export interface CurrencyAmount {
  amount: number;
  currency?: string | null;
}

export interface CurrencyTotal {
  currency: string;
  /** Integer minor units. */
  minor: number;
}

/** Mutable per-currency accumulator in minor units. */
export type MinorTotals = Map<string, number>;

export const addToTotals = (
  totals: MinorTotals,
  amount: number,
  currency: string | null | undefined,
  fallback?: string
): void => {
  const code = normalizeCurrency(currency, fallback);
  totals.set(code, (totals.get(code) ?? 0) + toMinor(amount, code));
};

/** Largest magnitude first, ties by code, so the primary currency is stable. */
export const sortTotals = (totals: MinorTotals): CurrencyTotal[] =>
  [...totals]
    .map(([currency, minor]) => ({ currency, minor }))
    .sort(
      (a, b) =>
        Math.abs(fromMinor(b.minor, b.currency)) -
          Math.abs(fromMinor(a.minor, a.currency)) ||
        a.currency.localeCompare(b.currency)
    );

/** Sums items per currency (minor units); currencies are never combined. */
export const sumByCurrency = (
  items: readonly CurrencyAmount[],
  fallback?: string
): CurrencyTotal[] => {
  const totals: MinorTotals = new Map();
  items.forEach(item =>
    addToTotals(totals, item.amount, item.currency, fallback)
  );
  return sortTotals(totals);
};

export const formatTotals = (
  totals: readonly CurrencyTotal[],
  locale?: string
): string[] => totals.map(t => formatMinor(t.minor, t.currency, locale));
