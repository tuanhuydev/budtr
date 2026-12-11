import { describe, expect, it } from 'vitest';

import { formatAmount, sanitize } from './amountFormat';

describe('formatAmount', () => {
  it.each([
    ['', ''],
    ['0', '0'],
    ['0123456', '123,456'],
    ['1000000', '1,000,000'],
    ['999', '999'],
    ['1000', '1,000'],
  ])('%j -> %j', (input, out) => {
    expect(formatAmount(input)).toBe(out);
  });
});

describe('sanitize', () => {
  it('keeps digits only', () => {
    expect(sanitize('1,234.5abc')).toBe('12345');
    expect(sanitize('')).toBe('');
  });

  it('round-trips a formatted value to the raw number string', () => {
    expect(sanitize(formatAmount('1234567'))).toBe('1234567');
  });
});
