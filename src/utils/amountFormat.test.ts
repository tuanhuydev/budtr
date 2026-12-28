import { describe, expect, it } from 'vitest';

import { formatAmount, parseAmount, sanitizeAmount } from './amountFormat';

describe('formatAmount', () => {
  it.each([
    ['', ''],
    ['0', '0'],
    ['0123456', '123,456'],
    ['1000000', '1,000,000'],
    ['999', '999'],
    ['1000', '1,000'],
    ['1234.5', '1,234.5'],
    ['1234.', '1,234.'],
    ['0.05', '0.05'],
  ])('%j -> %j', (input, out) => {
    expect(formatAmount(input)).toBe(out);
  });
});

describe('sanitizeAmount (typing)', () => {
  it('keeps digits only for a zero-decimal currency and rejects a decimal mark', () => {
    expect(sanitizeAmount('1,234,567', 'VND')).toBe('1234567');
    expect(sanitizeAmount('12.', 'VND')).toBeNull();
    expect(sanitizeAmount('12.5', 'JPY')).toBeNull();
  });

  it('allows up to two decimals for USD and EUR', () => {
    expect(sanitizeAmount('12.', 'USD')).toBe('12.');
    expect(sanitizeAmount('12.5', 'USD')).toBe('12.5');
    expect(sanitizeAmount('12.50', 'EUR')).toBe('12.50');
    expect(sanitizeAmount('.5', 'USD')).toBe('0.5');
  });

  it('rejects more decimals than the currency allows', () => {
    expect(sanitizeAmount('12.345', 'USD')).toBeNull();
    expect(sanitizeAmount('1.2.3', 'USD')).toBeNull();
  });

  it('allows three decimals for KWD', () => {
    expect(sanitizeAmount('1.234', 'KWD')).toBe('1.234');
    expect(sanitizeAmount('1.2345', 'KWD')).toBeNull();
  });

  it('strips leading zeros and junk, and round-trips the display text', () => {
    expect(sanitizeAmount('007', 'VND')).toBe('7');
    expect(sanitizeAmount('1,234.5abc', 'USD')).toBe('1234.5');
    expect(sanitizeAmount('', 'USD')).toBe('');
    expect(sanitizeAmount(formatAmount('1234567.5'), 'USD')).toBe('1234567.5');
  });
});

describe('parseAmount (paste, locale tolerant)', () => {
  it.each([
    ['1,234.50', 'USD', '1234.50'],
    ['1.234,50', 'USD', '1234.50'],
    ['1 234,5', 'EUR', '1234.5'],
    ['12,5', 'USD', '12.5'],
    ['1.000', 'VND', '1000'],
    ['1,000', 'VND', '1000'],
    ['1.000.000', 'VND', '1000000'],
    ['1,234,567.89', 'USD', '1234567.89'],
  ])('%j (%s) -> %j', (text, code, out) => {
    expect(parseAmount(text, code)).toBe(out);
  });

  it('settles a lone 3-digit separator by locale for 3-decimal currencies', () => {
    expect(parseAmount('1.234', 'KWD', 'en')).toBe('1.234');
    expect(parseAmount('1,234', 'KWD', 'en')).toBe('1234');
    expect(parseAmount('1,234', 'KWD', 'vi')).toBe('1.234');
  });

  it('rejects more decimals than allowed', () => {
    expect(parseAmount('12.345,678', 'USD')).toBeNull();
    expect(parseAmount('1.5', 'VND')).toBeNull();
    expect(parseAmount('1,234.567', 'USD')).toBeNull();
  });

  it('returns empty for empty and null for non-numeric text', () => {
    expect(parseAmount('', 'USD')).toBe('');
    expect(parseAmount('.', 'USD')).toBeNull();
  });
});

it('formatAmount keeps the sign of a negative balance', () => {
  expect(formatAmount('-500')).toBe('-500');
  expect(formatAmount('-1234567.5')).toBe('-1,234,567.5');
});
