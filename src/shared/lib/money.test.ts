import { describe, expect, it } from 'vitest';

import {
  currencyExponent,
  formatMoney,
  fromMinor,
  normalizeCurrency,
  sumByCurrency,
  sumMinor,
  toMinor,
} from './money';

describe('currencyExponent', () => {
  it.each([
    ['VND', 0],
    ['JPY', 0],
    ['USD', 2],
    ['EUR', 2],
    ['KWD', 3],
    ['usd', 2],
  ])('%s -> %i', (code, exp) => {
    expect(currencyExponent(code)).toBe(exp);
  });

  it('falls back to VND (0) for a malformed code', () => {
    expect(currencyExponent('')).toBe(0);
    expect(normalizeCurrency('??')).toBe('VND');
  });
});

describe('toMinor / fromMinor', () => {
  it('scales by the currency exponent', () => {
    expect(toMinor(12.34, 'USD')).toBe(1234);
    expect(toMinor(1500, 'VND')).toBe(1500);
    expect(toMinor(1.234, 'KWD')).toBe(1234);
    expect(fromMinor(1234, 'USD')).toBe(12.34);
    expect(fromMinor(1234, 'KWD')).toBe(1.234);
  });

  it('rounds to the nearest minor unit', () => {
    expect(toMinor(1.005, 'USD')).toBe(101);
    expect(toMinor(0.004, 'USD')).toBe(0);
    expect(toMinor(1500.6, 'VND')).toBe(1501);
    expect(toMinor(Number.NaN, 'USD')).toBe(0);
  });
});

describe('sumMinor', () => {
  it('is exact where float addition is not', () => {
    expect(0.1 + 0.2).not.toBe(0.3);
    expect(fromMinor(sumMinor([0.1, 0.2], 'USD'), 'USD')).toBe(0.3);
    expect(sumMinor([0.1, 0.2], 'USD')).toBe(30);
  });

  it('adds many cents without drift', () => {
    const amounts = Array.from({ length: 1000 }, () => 0.1);
    expect(sumMinor(amounts, 'USD')).toBe(10000);
  });
});

describe('sumByCurrency', () => {
  it('never mixes currencies', () => {
    const totals = sumByCurrency([
      { amount: 0.1, currency: 'USD' },
      { amount: 0.2, currency: 'USD' },
      { amount: 50000, currency: 'VND' },
      { amount: 25000, currency: 'vnd' },
    ]);
    expect(totals).toEqual([
      { currency: 'VND', minor: 75000 },
      { currency: 'USD', minor: 30 },
    ]);
  });

  it('uses the fallback for a missing currency', () => {
    expect(sumByCurrency([{ amount: 5 }], 'EUR')).toEqual([
      { currency: 'EUR', minor: 500 },
    ]);
  });
});

describe('formatMoney', () => {
  it('uses the right symbol and decimals', () => {
    expect(formatMoney(1234.5, 'USD', 'en-US')).toBe('$1,234.50');
    expect(formatMoney(1234567, 'VND', 'en-US')).toBe('₫1,234,567');
    expect(formatMoney(1234, 'JPY', 'en-US')).toBe('¥1,234');
    expect(formatMoney(1.234, 'KWD', 'en-US')).toContain('1.234');
  });
});
