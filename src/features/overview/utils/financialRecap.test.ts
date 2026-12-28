import { describe, expect, it } from 'vitest';

import type { ProfileHealth } from '@/types/financialProfile';

import { freedomCoverage, nextStep } from './financialRecap';

type Overrides = Partial<ProfileHealth['derived']> & {
  missing?: string[];
  insurance?: 'green' | 'red';
};

const health = ({
  missing = [],
  insurance = 'green',
  ...derived
}: Overrides = {}): ProfileHealth => ({
  ladder: {
    tracking: { status: 'green', months: 6 },
    goal: { status: 'green', hasIncome: true, hasTarget: true },
    foundation: {
      status: 'green',
      items: { debt: 'green', emergency: 'green', insurance },
    },
    investing: { status: 'unknown', warnings: [] },
  },
  derived: {
    freedomNumber: 1000,
    essentialMonthly: 10,
    monthlyIncome: 100,
    liquidSavings: 60,
    emergencyMonths: 6,
    fundUpdatedAt: null,
    highInterestDebtCount: 0,
    actualAnnualSpend: 1200,
    ...derived,
  },
  completeness: { filled: 6 - missing.length, total: 6, missing },
});

describe('nextStep', () => {
  it('picks the first problem in order of urgency', () => {
    const all: Overrides = {
      missing: ['target'],
      actualAnnualSpend: 1201,
      emergencyMonths: 0.5,
      highInterestDebtCount: 1,
      insurance: 'red',
    };
    expect(nextStep(health(all))).toBe('completeProfile');
    expect(nextStep(health({ ...all, missing: [] }))).toBe('spendLess');

    const inBudget = { ...all, missing: [], actualAnnualSpend: 1200 };
    expect(nextStep(health(inBudget))).toBe('startFund');
    expect(nextStep(health({ ...inBudget, emergencyMonths: 1 }))).toBe(
      'payDebt'
    );

    const noDebt = { ...inBudget, highInterestDebtCount: 0 };
    expect(nextStep(health({ ...noDebt, emergencyMonths: 5.9 }))).toBe(
      'growFund'
    );
    expect(nextStep(health({ ...noDebt, emergencyMonths: 6 }))).toBe(
      'getInsurance'
    );
  });

  it('is on track when nothing matches', () => {
    expect(nextStep(health())).toBe('onTrack');
  });

  it('does not call unknown spending overspending', () => {
    expect(nextStep(health({ actualAnnualSpend: null }))).toBe('onTrack');
  });
});

describe('freedomCoverage', () => {
  it('is the share covered, kept between 0 and 1', () => {
    expect(freedomCoverage(153, 1000)).toBe(0.153);
    expect(freedomCoverage(2000, 1000)).toBe(1);
    expect(freedomCoverage(-50, 1000)).toBe(0);
  });

  it('is null without a freedom number', () => {
    expect(freedomCoverage(100, null)).toBeNull();
    expect(freedomCoverage(100, 0)).toBeNull();
  });
});
