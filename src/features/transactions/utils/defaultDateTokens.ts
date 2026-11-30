import { endOfMonth, format, startOfMonth } from 'date-fns';

/** The range the search box opens with: the current month. */
export const defaultDateTokens = (today: Date = new Date()): string[] => [
  `start:${format(startOfMonth(today), 'yyyy-MM-dd')}`,
  `end:${format(endOfMonth(today), 'yyyy-MM-dd')}`,
];
