export enum ExpenseType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE',
  TRANSFER = 'TRANSFER',
  /** Sets an asset to its real balance; never income or spend. */
  SYNC = 'SYNC',
}

export enum ExpenseCategory {
  NONE = 'NONE',
  FOOD = 'FOOD',
  GROCERY = 'GROCERY',
  BEVERAGE = 'BEVERAGE',
  TRANSPORTATION = 'TRANSPORTATION',
  ENTERTAINMENT = 'ENTERTAINMENT',
  UTILITIES = 'UTILITIES',
  HEALTHCARE = 'HEALTHCARE',
  EDUCATION = 'EDUCATION',
  SHOPPING = 'SHOPPING',
  TRAVEL = 'TRAVEL',
  SALARY = 'SALARY',
  BUSINESS = 'BUSINESS',
  INVESTMENT = 'INVESTMENT',
  SUPPORT = 'SUPPORT',
  OTHER = 'OTHER',
}

export enum ExpenseBehavior {
  FIXED = 'FIXED',
  VARIABLE = 'VARIABLE',
}

export type DropdownOption<T> = {
  label: string;
  value: T;
};
