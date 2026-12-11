import {
  endOfMonth,
  format,
  getDay,
  getDaysInMonth,
  startOfMonth,
  subMonths,
} from 'date-fns';

import { formatMoney } from '@/shared/lib/money';

export type GridSlot = { day: number } | null;
export type HeatThresholds = [number, number, number, number];

/** 'YYYY-MM-DD' in local time. */
export const toDayKey = (d: Date): string => format(d, 'yyyy-MM-dd');

/** Current month plus the 11 before it, month-aligned: 1st of that month → today. */
export const heatWindow = (today: Date): { from: string; to: string } => ({
  from: toDayKey(startOfMonth(subMonths(today, 11))),
  to: toDayKey(today),
});

/** Whole month (month is 0-based); the current month ends at `today`. */
export const monthRange = (
  year: number,
  month: number,
  today: Date
): { from: string; to: string } => {
  const first = new Date(year, month, 1);
  const isCurrent = today.getFullYear() === year && today.getMonth() === month;
  return {
    from: toDayKey(first),
    to: toDayKey(isCurrent ? today : endOfMonth(first)),
  };
};

/** Weeks Monday → Sunday for a month (0-based); slots outside the month are null. */
export const buildMonthGrid = (year: number, month: number): GridSlot[][] => {
  const first = new Date(year, month, 1);
  const lead = (getDay(first) + 6) % 7; // Monday = 0
  const slots: GridSlot[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: getDaysInMonth(first) }, (_, i) => ({
      day: i + 1,
    })),
  ];
  while (slots.length % 7 !== 0) slots.push(null);

  const weeks: GridSlot[][] = [];
  for (let i = 0; i < slots.length; i += 7) weeks.push(slots.slice(i, i + 7));
  return weeks;
};

/** Quintile cut points of the non-zero amounts (20/40/60/80th percentile). */
export const heatThresholds = (amounts: number[]): HeatThresholds => {
  const sorted = amounts.filter(a => a > 0).sort((a, b) => a - b);
  const n = sorted.length;
  if (n === 0) return [0, 0, 0, 0];
  const q = (p: number) => sorted[Math.min(n - 1, Math.floor(p * n))];
  return [q(0.2), q(0.4), q(0.6), q(0.8)];
};

/** 0 = no spend, 1..5 = quintile of the non-zero amounts. */
export const heatLevel = (
  amount: number,
  th: HeatThresholds
): 0 | 1 | 2 | 3 | 4 | 5 => {
  if (amount === 0) return 0;
  return (1 + th.filter(t => t <= amount).length) as 1 | 2 | 3 | 4 | 5;
};

const oneDecimal = (n: number, unit: string) =>
  `${n.toFixed(1).replace(/\.0$/, '')}${unit}`;

/** 950 → '950', 285000 → '285k', 1200000 → '1.2M', 2500000000 → '2.5B'. */
export const formatCompactAmount = (n: number): string => {
  if (n < 1e3) return String(n);
  if (n < 1e6) return `${Math.round(n / 1e3)}k`;
  if (n < 1e9) return oneDecimal(n / 1e6, 'M');
  return oneDecimal(n / 1e9, 'B');
};

/**
 * 32500000, 'VND' -> '₫32,500,000'. The daily-spend endpoint sums without a
 * currency, so callers label it with the display currency.
 */
export const formatSpend = (
  n: number,
  currency: string,
  locale?: string
): string => formatMoney(n, currency, locale);
