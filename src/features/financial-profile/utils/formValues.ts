import { z } from 'zod';

import type { ExpenseCategory } from '@/types/common';
import type {
  FinancialProfileData,
  ProfileSuggestions,
} from '@/types/financialProfile';

export const DEFAULT_WITHDRAWAL_RATE = 0.04;
export const DEFAULT_HIGH_INTEREST_THRESHOLD = 0.1;

export const FREQUENCIES = ['monthly', 'quarterly', 'yearly'] as const;
export const INCOME_KINDS = ['salary', 'business', 'passive', 'other'] as const;
export const SPENDING_KINDS = ['essential', 'discretionary'] as const;

// Form fields hold strings, so every rule is checked on the text typed.
const money = z.string().regex(/^\d{1,15}$/, 'invalidAmount');
const percent = (min: number, max: number) =>
  z
    .string()
    .refine(
      v => v.trim() !== '' && Number(v) >= min && Number(v) <= max,
      'invalidPercent'
    );
const name = z.string().trim().min(1, 'nameRequired').max(100, 'nameTooLong');

export const profileSchema = z
  .object({
    incomes: z.array(
      z.object({
        id: z.string(),
        name,
        amount: money,
        frequency: z.enum(FREQUENCIES),
        kind: z.enum(INCOME_KINDS),
        stable: z.boolean(),
      })
    ),
    targetAnnualSpend: z.union([z.literal(''), money]),
    withdrawalRatePct: percent(1, 10),
    plannedSpending: z.array(
      z.object({
        category: z.string(),
        monthlyAmount: money,
        kind: z.enum(SPENDING_KINDS),
      })
    ),
    debtState: z.enum(['unknown', 'none', 'some']),
    debts: z.array(
      z.object({
        id: z.string(),
        name: z.string(),
        balance: z.string(),
        annualRatePct: z.string(),
        minMonthlyPayment: z.string(),
      })
    ),
    fundIds: z.array(z.string()).nullable(),
    insurance: z.enum(['unknown', 'yes', 'no']),
    highInterestPct: percent(0, 500),
  })
  // Debt rows only count when the user says there are debts.
  .superRefine((values, ctx) => {
    if (values.debtState !== 'some') return;
    const rules = {
      name,
      balance: money,
      annualRatePct: percent(0, 500),
      minMonthlyPayment: money,
    };
    values.debts.forEach((debt, index) => {
      for (const [field, rule] of Object.entries(rules)) {
        const result = rule.safeParse(debt[field as keyof typeof rules]);
        if (!result.success) {
          ctx.addIssue({
            code: 'custom',
            path: ['debts', index, field],
            message: result.error.issues[0].message,
          });
        }
      }
    });
  });

export type ProfileFormValues = z.infer<typeof profileSchema>;

export const newId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

// Rounded so that 0.3 reads as "30" and survives the round trip.
export const toPercent = (rate: number) => String(Math.round(rate * 1e6) / 1e4);
export const fromPercent = (text: string) =>
  Math.round(Number(text) * 1e4) / 1e6;

export const emptyDebt = () => ({
  id: newId(),
  name: '',
  balance: '',
  annualRatePct: '',
  minMonthlyPayment: '0',
});

export const toFormValues = (
  profile: FinancialProfileData
): ProfileFormValues => ({
  incomes: profile.incomes.map(income => ({
    ...income,
    amount: String(income.amount),
  })),
  targetAnnualSpend:
    profile.expectation.targetAnnualSpend === null
      ? ''
      : String(profile.expectation.targetAnnualSpend),
  withdrawalRatePct: toPercent(profile.expectation.withdrawalRate),
  plannedSpending: profile.plannedSpending.map(line => ({
    ...line,
    monthlyAmount: String(line.monthlyAmount),
  })),
  debtState:
    profile.debts === null ? 'unknown' : profile.debts.length ? 'some' : 'none',
  debts: (profile.debts ?? []).map(debt => ({
    id: debt.id,
    name: debt.name,
    balance: String(debt.balance),
    annualRatePct: toPercent(debt.annualRate),
    minMonthlyPayment: String(debt.minMonthlyPayment),
  })),
  fundIds: profile.foundation.emergencyFundAssetIds,
  insurance:
    profile.foundation.hasHealthInsurance === null
      ? 'unknown'
      : profile.foundation.hasHealthInsurance
        ? 'yes'
        : 'no',
  highInterestPct: toPercent(profile.assumptions.highInterestThreshold),
});

export const fromFormValues = (
  values: ProfileFormValues
): FinancialProfileData => ({
  incomes: values.incomes.map(income => ({
    ...income,
    name: income.name.trim(),
    amount: Number(income.amount),
  })),
  expectation: {
    targetAnnualSpend:
      values.targetAnnualSpend === '' ? null : Number(values.targetAnnualSpend),
    withdrawalRate: fromPercent(values.withdrawalRatePct),
  },
  debts:
    values.debtState === 'unknown'
      ? null
      : values.debtState === 'none'
        ? []
        : values.debts.map(debt => ({
            id: debt.id,
            name: debt.name.trim(),
            balance: Number(debt.balance),
            annualRate: fromPercent(debt.annualRatePct),
            minMonthlyPayment: Number(debt.minMonthlyPayment),
          })),
  plannedSpending: values.plannedSpending.map(line => ({
    category: line.category as ExpenseCategory,
    monthlyAmount: Number(line.monthlyAmount),
    kind: line.kind,
  })),
  foundation: {
    emergencyFundAssetIds: values.fundIds,
    hasHealthInsurance:
      values.insurance === 'unknown' ? null : values.insurance === 'yes',
  },
  assumptions: {
    highInterestThreshold: fromPercent(values.highInterestPct),
  },
});

export const suggestedIncome = (
  suggestion: ProfileSuggestions['incomes'][number],
  label: string
): ProfileFormValues['incomes'][number] => ({
  id: newId(),
  name: label,
  amount: String(suggestion.amount),
  frequency: suggestion.frequency,
  kind: suggestion.kind,
  stable: suggestion.stable,
});

/** Spending lines from history; kinds the user already chose are kept. */
export const suggestedSpending = (
  suggestions: ProfileSuggestions,
  current: ProfileFormValues['plannedSpending'] = []
): ProfileFormValues['plannedSpending'] => {
  const chosen = new Map(current.map(line => [line.category, line]));
  const suggested = suggestions.plannedSpending.map(line => ({
    category: line.category as string,
    // A rare expense trims to zero; its average is the useful figure.
    monthlyAmount: String(line.monthlyAmount || line.mean),
    kind: chosen.get(line.category)?.kind ?? line.kind,
  }));
  const covered = new Set(suggested.map(line => line.category));
  return [...suggested, ...current.filter(l => !covered.has(l.category))];
};

const preselectedFund = ({ assets }: ProfileSuggestions) => {
  const ids = assets.filter(a => a.preselected).map(a => a.id);
  return ids.length ? ids : null;
};

/** The onboarding draft. Nothing is saved until the user confirms. */
export const draftFromSuggestions = (
  suggestions: ProfileSuggestions,
  incomeLabel: (category: ExpenseCategory) => string
): ProfileFormValues => ({
  incomes: suggestions.incomes.map(income =>
    suggestedIncome(income, incomeLabel(income.category))
  ),
  targetAnnualSpend: suggestions.targetAnnualSpend
    ? String(suggestions.targetAnnualSpend.suggested)
    : '',
  withdrawalRatePct: toPercent(DEFAULT_WITHDRAWAL_RATE),
  plannedSpending: suggestedSpending(suggestions),
  // History says nothing about debts or insurance, so the user has to.
  debtState: 'unknown',
  debts: [],
  // With nothing to preselect the fund stays undeclared, not empty.
  fundIds: preselectedFund(suggestions),
  insurance: 'unknown',
  highInterestPct: toPercent(DEFAULT_HIGH_INTEREST_THRESHOLD),
});
