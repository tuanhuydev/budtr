import { format, parseISO, set } from 'date-fns';

/** The user's local calendar day, as an `<input type="date">` value. */
export const toDateInput = (value: Date | string = new Date()): string =>
  format(new Date(value), 'yyyy-MM-dd');

/**
 * Local midnight of an `<input type="date">` value, or null when it is empty.
 * parseISO reads a bare date as local; `new Date(day)` would read it as UTC.
 */
export const parseDateInput = (day: string): Date | null =>
  day ? parseISO(day) : null;

/**
 * Timestamp to save for a picked day. Keeps `original` when the day is
 * unchanged, so editing doesn't move a transaction's time. Otherwise uses local
 * noon, which stays on the same day in UTC (the API groups stats by UTC day).
 */
export const fromDateInput = (day: string, original?: string): string => {
  if (original && toDateInput(original) === day) return original;
  // parseISO reads a bare date as local; `new Date(day)` would read it as UTC.
  return set(parseISO(day), { hours: 12 }).toISOString();
};
