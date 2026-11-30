import {
  endOfMonth,
  endOfYear,
  format,
  isSameDay,
  isSameMonth,
  isSameYear,
  parseISO,
  startOfMonth,
  startOfYear,
  subMonths,
} from 'date-fns';

/** A date range as `YYYY-MM-DD` bounds; a missing side is open. */
export interface Period {
  start?: string;
  end?: string;
}

export type PeriodPreset = 'thisMonth' | 'lastMonth' | 'thisYear' | 'allTime';

const day = (date: Date) => format(date, 'yyyy-MM-dd');

export const presetPeriod = (
  preset: PeriodPreset,
  today: Date = new Date()
): Period => {
  if (preset === 'allTime') return {};
  if (preset === 'thisYear') {
    return { start: day(startOfYear(today)), end: day(endOfYear(today)) };
  }
  const month = preset === 'lastMonth' ? subMonths(today, 1) : today;
  return { start: day(startOfMonth(month)), end: day(endOfMonth(month)) };
};

/** Short button label: "Dec 2026", "2026" or "1 Dec – 12 Dec". */
export const formatPeriod = (
  { start, end }: Period,
  locale: string,
  allTime: string
): string => {
  if (!start && !end) return allTime;
  const text = (date: Date, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, options).format(date);
  const short = (value: string) =>
    text(parseISO(value), { day: 'numeric', month: 'short' });

  if (!start) return `– ${short(end!)}`;
  if (!end) return `${short(start)} –`;

  const from = parseISO(start);
  const to = parseISO(end);
  const startsMonth = isSameDay(from, startOfMonth(from));
  if (startsMonth && isSameMonth(from, to) && isSameDay(to, endOfMonth(to))) {
    return text(from, { month: 'short', year: 'numeric' });
  }
  if (
    isSameDay(from, startOfYear(from)) &&
    isSameYear(from, to) &&
    isSameDay(to, endOfYear(to))
  ) {
    return String(from.getFullYear());
  }
  return `${short(start)} – ${short(end)}`;
};
