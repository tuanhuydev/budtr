import { currencyExponent } from '@/shared/lib/money';

/**
 * Amount text handling for inputs. The form value is a canonical string:
 * digits with '.' as the only decimal mark ("1234.5"), never grouped.
 */

const stripLeadingZeros = (int: string) => int.replace(/^0+(?=\d)/, '');

const build = (int: string, frac: string | null): string => {
  const whole = stripLeadingZeros(int) || (frac !== null ? '0' : '');
  return frac === null ? whole : `${whole}.${frac}`;
};

/**
 * Typing: ',' is a thousands mark (dropped), '.' the decimal mark, anything
 * else is ignored. Returns `null` when the text is not allowed for the
 * currency (a second '.', or more decimals than its minor unit has) so the
 * caller can keep the previous value.
 */
export function sanitizeAmount(text: string, currency: string): string | null {
  const exponent = currencyExponent(currency);
  const cleaned = text.replace(/[^0-9.]/g, '');
  const parts = cleaned.split('.');
  if (parts.length > 2) return null;
  if (parts.length === 1) return build(parts[0], null);
  if (exponent === 0 || parts[1].length > exponent) return null;
  return build(parts[0], parts[1]);
}

/** Decimal mark of a locale, used only to settle an ambiguous lone separator. */
const localeDecimal = (locale: string): string => {
  try {
    return (
      new Intl.NumberFormat(locale)
        .formatToParts(1.1)
        .find(p => p.type === 'decimal')?.value ?? '.'
    );
  } catch {
    return '.';
  }
};

/**
 * Pasted or stored text in any common notation ("1,234.50", "1.234,50",
 * "1 234,5", "1.000"). Returns the canonical string, or `null` when it has
 * more decimals than the currency allows or is not a number.
 */
export function parseAmount(
  text: string,
  currency: string,
  locale = 'en'
): string | null {
  const exponent = currencyExponent(currency);
  const cleaned = text.replace(/[^0-9.,]/g, '');
  if (!/\d/.test(cleaned)) return cleaned ? null : '';

  const lastDot = cleaned.lastIndexOf('.');
  const lastComma = cleaned.lastIndexOf(',');
  let decimalMark: string | null = null;

  if (lastDot >= 0 && lastComma >= 0) {
    decimalMark = lastDot > lastComma ? '.' : ',';
  } else if (lastDot >= 0 || lastComma >= 0) {
    const mark = lastDot >= 0 ? '.' : ',';
    const count = cleaned.split(mark).length - 1;
    const after = cleaned.length - cleaned.lastIndexOf(mark) - 1;
    if (count === 1) {
      if (after !== 3) decimalMark = mark;
      else if (exponent > 0 && localeDecimal(locale) === mark) {
        decimalMark = mark;
      }
    }
  }

  let int = cleaned;
  let frac: string | null = null;
  if (decimalMark) {
    const at = cleaned.lastIndexOf(decimalMark);
    int = cleaned.slice(0, at);
    frac = cleaned.slice(at + 1);
  }
  int = int.replace(/[.,]/g, '');
  if (frac !== null && (exponent === 0 || frac.length > exponent)) return null;
  return build(int, frac);
}

/**
 * Display text: thousands separated with ',', decimals kept as typed.
 *
 * @example
 * formatAmount("0123456"); // "123,456"
 * formatAmount("1234.5"); // "1,234.5"
 */
export function formatAmount(canonical: string): string {
  if (!canonical) return '';
  const [int, frac] = canonical.split('.');
  const grouped = stripLeadingZeros(int).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return frac === undefined ? grouped : `${grouped || '0'}.${frac}`;
}
