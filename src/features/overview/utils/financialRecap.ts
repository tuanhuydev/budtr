import type { ProfileHealth } from '@/types/financialProfile';

export type NextStep =
  | 'completeProfile'
  | 'spendLess'
  | 'startFund'
  | 'payDebt'
  | 'growFund'
  | 'getInsurance'
  | 'onTrack';

const STARTER_FUND_MONTHS = 1;
const FULL_FUND_MONTHS = 6;

/** The one thing to do next: the first rule that matches wins. */
export const nextStep = ({
  completeness,
  derived,
  ladder,
}: ProfileHealth): NextStep => {
  const { actualAnnualSpend, emergencyMonths, monthlyIncome } = derived;
  const fund = emergencyMonths ?? 0;

  if (completeness.missing.length > 0) return 'completeProfile';
  if (actualAnnualSpend !== null && actualAnnualSpend > monthlyIncome * 12) {
    return 'spendLess';
  }
  if (fund < STARTER_FUND_MONTHS) return 'startFund';
  if (derived.highInterestDebtCount > 0) return 'payDebt';
  if (fund < FULL_FUND_MONTHS) return 'growFund';
  if (ladder.foundation.items.insurance === 'red') return 'getInsurance';
  return 'onTrack';
};

/** Share of the freedom number the assets cover, 0 to 1; `null` without a goal. */
export const freedomCoverage = (
  netWorth: number,
  freedomNumber: number | null
): number | null =>
  freedomNumber ? Math.min(Math.max(netWorth / freedomNumber, 0), 1) : null;
