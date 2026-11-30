import { endOfDay, parseISO, startOfDay } from 'date-fns';

import type { FetchTransactionsParams } from '@/services/api';

import type { ParsedQuery } from './parseTransactionQuery';

type FilterParams = Pick<
  FetchTransactionsParams,
  | 'startDate'
  | 'endDate'
  | 'type'
  | 'category'
  | 'behavior'
  | 'source'
  | 'excludeType'
  | 'excludeCategory'
  | 'excludeBehavior'
  | 'excludeSource'
  | 'search'
>;

const orUndefined = (values: string[]) => (values.length ? values : undefined);

/**
 * Maps a parsed query onto transaction list params. `start:` and `end:` are
 * local calendar days, both inclusive.
 */
export const toFetchParams = (parsed: ParsedQuery): FilterParams => {
  // parseISO reads a bare date as a local day.
  const { start, end } = parsed;
  return {
    startDate: start ? startOfDay(parseISO(start)) : undefined,
    endDate: end ? endOfDay(parseISO(end)) : undefined,
    type: orUndefined(parsed.type.include),
    category: orUndefined(parsed.category.include),
    behavior: orUndefined(parsed.behavior.include),
    source: orUndefined(parsed.source.include),
    excludeType: orUndefined(parsed.type.exclude),
    excludeCategory: orUndefined(parsed.category.exclude),
    excludeBehavior: orUndefined(parsed.behavior.exclude),
    excludeSource: orUndefined(parsed.source.exclude),
    search: parsed.freeText || undefined,
  };
};
