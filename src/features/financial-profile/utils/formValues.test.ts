import { describe, expect, it } from 'vitest';

import { ExpenseCategory } from '@/types/common';
import type {
  FinancialProfileData,
  ProfileSuggestions,
} from '@/types/financialProfile';

import {
  draftFromSuggestions,
  fromFormValues,
  profileSchema,
  suggestedSpending,
  toFormValues,
} from './formValues';

const profile: FinancialProfileData = {
  incomes: [
    {
      id: 'a',
      name: 'Salary',
      amount: 40_000_000,
      frequency: 'monthly',
      kind: 'salary',
      stable: true,
    },
  ],
  expectation: { targetAnnualSpend: 204_000_000, withdrawalRate: 0.04 },
  debts: [
    {
      id: 'd',
      name: 'Card',
      balance: 20_000_000,
      annualRate: 0.3,
      minMonthlyPayment: 1_000_000,
    },
  ],
  plannedSpending: [
    {
      category: ExpenseCategory.FOOD,
      monthlyAmount: 6_000_000,
      kind: 'essential',
    },
  ],
  foundation: { emergencyFundAssetIds: ['x'], hasHealthInsurance: false },
  assumptions: { highInterestThreshold: 0.1 },
};

const suggestions: ProfileSuggestions = {
  monthsUsed: 11,
  lowConfidence: false,
  incomes: [
    {
      category: ExpenseCategory.SALARY,
      kind: 'salary',
      amount: 40_000_000,
      frequency: 'monthly',
      stable: true,
      monthsPresent: 11,
    },
  ],
  plannedSpending: [
    {
      category: ExpenseCategory.TRAVEL,
      kind: 'discretionary',
      monthlyAmount: 0,
      mean: 900_000,
      median: 0,
      trimmedMean: 0,
      monthsPresent: 1,
      regular: false,
    },
  ],
  targetAnnualSpend: { suggested: 240e6, mean: 260e6, median: 200e6 },
  assets: [
    {
      id: 'cash',
      name: 'Wallet',
      type: 'CASH' as never,
      currentBalance: 1,
      updatedAt: '',
      preselected: true,
    },
    {
      id: 'gold',
      name: 'Ring',
      type: 'GOLD' as never,
      currentBalance: 1,
      updatedAt: '',
      preselected: false,
    },
  ],
};

describe('profile form values', () => {
  it('round-trips a profile unchanged', () => {
    const values = toFormValues(profile);
    expect(profileSchema.safeParse(values).success).toBe(true);
    expect(values.debts[0].annualRatePct).toBe('30');
    expect(fromFormValues(values)).toEqual(profile);
  });

  it('keeps not declared apart from none', () => {
    const undeclared = {
      ...profile,
      debts: null,
      expectation: { targetAnnualSpend: null, withdrawalRate: 0.04 },
      foundation: { emergencyFundAssetIds: null, hasHealthInsurance: null },
    };
    expect(fromFormValues(toFormValues(undeclared))).toEqual(undeclared);
    expect(
      fromFormValues(toFormValues({ ...profile, debts: [] })).debts
    ).toEqual([]);
  });

  it('only validates debt rows when there are debts', () => {
    const values = toFormValues(profile);
    values.debts[0].name = '';
    expect(profileSchema.safeParse(values).success).toBe(false);
    values.debtState = 'none';
    expect(profileSchema.safeParse(values).success).toBe(true);
  });

  it('rejects decimals and a zero withdrawal rate', () => {
    const values = toFormValues(profile);
    values.incomes[0].amount = '1.5';
    values.withdrawalRatePct = '0';
    expect(profileSchema.safeParse(values).error?.issues).toHaveLength(2);
  });

  it('drafts from history and leaves debts and insurance open', () => {
    const draft = draftFromSuggestions(suggestions, () => 'Salary');
    expect(draft.targetAnnualSpend).toBe('240000000');
    expect(draft.plannedSpending[0].monthlyAmount).toBe('900000');
    expect(draft.fundIds).toEqual(['cash']);
    expect(draft.debtState).toBe('unknown');
    expect(draft.insurance).toBe('unknown');
  });

  it('leaves the fund undeclared with nothing to preselect', () => {
    const draft = draftFromSuggestions(
      { ...suggestions, assets: [suggestions.assets[1]] },
      () => 'Salary'
    );
    expect(draft.fundIds).toBeNull();
  });

  it('refills amounts without losing chosen kinds or extra lines', () => {
    const lines = suggestedSpending(suggestions, [
      { category: 'TRAVEL', monthlyAmount: '1', kind: 'essential' },
      { category: 'FOOD', monthlyAmount: '5', kind: 'essential' },
    ]);
    expect(lines).toEqual([
      { category: 'TRAVEL', monthlyAmount: '900000', kind: 'essential' },
      { category: 'FOOD', monthlyAmount: '5', kind: 'essential' },
    ]);
  });
});
