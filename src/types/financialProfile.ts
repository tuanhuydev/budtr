import type { AssetType } from './asset';
import type { ExpenseCategory } from './common';

export type IncomeFrequency = 'monthly' | 'quarterly' | 'yearly';
export type IncomeKind = 'salary' | 'business' | 'passive' | 'other';
export type SpendingKind = 'essential' | 'discretionary';
export type HealthStatus = 'green' | 'yellow' | 'red' | 'unknown';

export type Income = {
  id: string;
  name: string;
  amount: number;
  frequency: IncomeFrequency;
  kind: IncomeKind;
  stable: boolean;
};

export type Debt = {
  id: string;
  name: string;
  balance: number;
  /** 0.3 = 30% a year. */
  annualRate: number;
  minMonthlyPayment: number;
};

export type PlannedSpending = {
  category: ExpenseCategory;
  monthlyAmount: number;
  kind: SpendingKind;
};

export type FinancialProfileData = {
  incomes: Income[];
  expectation: { targetAnnualSpend: number | null; withdrawalRate: number };
  /** `null` = not declared, `[]` = no debts. */
  debts: Debt[] | null;
  plannedSpending: PlannedSpending[];
  foundation: {
    emergencyFundAssetIds: string[] | null;
    hasHealthInsurance: boolean | null;
  };
  assumptions: { highInterestThreshold: number };
};

export type FinancialProfile = FinancialProfileData & {
  id: string;
  updatedAt: string;
};

export type FundAsset = {
  id: string;
  name: string;
  type: AssetType;
  currentBalance: number;
  updatedAt: string;
  preselected: boolean;
};

export type ProfileSuggestions = {
  monthsUsed: number;
  lowConfidence: boolean;
  incomes: Array<{
    category: ExpenseCategory;
    kind: IncomeKind;
    amount: number;
    frequency: IncomeFrequency;
    stable: boolean;
    monthsPresent: number;
  }>;
  plannedSpending: Array<{
    category: ExpenseCategory;
    kind: SpendingKind;
    monthlyAmount: number;
    mean: number;
    median: number;
    trimmedMean: number;
    monthsPresent: number;
    regular: boolean;
  }>;
  targetAnnualSpend: {
    suggested: number;
    mean: number;
    median: number;
  } | null;
  assets: FundAsset[];
};

export type InvestingWarning =
  | 'high_interest_debt'
  | 'emergency_fund_low'
  | 'no_health_insurance'
  | 'foundation_incomplete';

export type ProfileHealth = {
  ladder: {
    tracking: { status: HealthStatus; months: number };
    goal: { status: HealthStatus; hasIncome: boolean; hasTarget: boolean };
    foundation: {
      status: HealthStatus;
      items: {
        debt: HealthStatus;
        emergency: HealthStatus;
        insurance: HealthStatus;
      };
    };
    investing: { status: HealthStatus; warnings: InvestingWarning[] };
  };
  derived: {
    freedomNumber: number | null;
    essentialMonthly: number;
    monthlyIncome: number;
    liquidSavings: number | null;
    emergencyMonths: number | null;
    fundUpdatedAt: string | null;
    highInterestDebtCount: number;
    actualAnnualSpend: number | null;
  };
  completeness: { filled: number; total: number; missing: string[] };
};

export type ProfileAnalysis = {
  monthly: Array<{
    month: string;
    income: number;
    consumption: number;
    invested: number;
  }>;
  categories: Array<{
    category: ExpenseCategory;
    kind: SpendingKind | null;
    planned: number | null;
    actualMonthly: number;
  }>;
};
