import { describe, expect, it } from 'vitest';

import { isBalanceUnchanged, isValidBalance } from './assetBalance';

const overdrawn = { currentBalance: -500 };

describe('isValidBalance', () => {
  it('accepts 0 for new and saved assets', () => {
    expect(isValidBalance('0', 'USD')).toBe(true);
    expect(isValidBalance('0', 'USD', { currentBalance: 0 })).toBe(true);
  });

  it('accepts a negative balance only when it was already there', () => {
    expect(isValidBalance('-500', 'USD', overdrawn)).toBe(true);
    expect(isValidBalance('-400', 'USD', overdrawn)).toBe(false);
    expect(isValidBalance('-500', 'USD')).toBe(false);
  });

  it('rejects an empty or non-numeric balance', () => {
    expect(isValidBalance('', 'USD')).toBe(false);
    expect(isValidBalance('.', 'USD')).toBe(false);
  });
});

describe('isBalanceUnchanged', () => {
  it('compares the amounts, not how they are written', () => {
    expect(isBalanceUnchanged(-500, 'USD', overdrawn)).toBe(true);
    expect(isBalanceUnchanged(0.3, 'USD', { currentBalance: 0.1 + 0.2 })).toBe(
      true
    );
  });

  it('is false for a new balance or a new asset', () => {
    expect(isBalanceUnchanged(500, 'USD', overdrawn)).toBe(false);
    expect(isBalanceUnchanged(0, 'USD', null)).toBe(false);
  });
});
