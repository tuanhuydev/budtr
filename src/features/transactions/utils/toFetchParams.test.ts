import { describe, expect, it } from 'vitest';

import { parseTransactionQuery } from './parseTransactionQuery';
import { toFetchParams } from './toFetchParams';

describe('toFetchParams', () => {
  it('turns start: and end: into inclusive local days', () => {
    const params = toFetchParams(
      parseTransactionQuery('start:2026-08-01 end:2026-08-30 category:food')
    );
    expect(params.startDate).toEqual(new Date(2026, 7, 1, 0, 0, 0, 0));
    expect(params.endDate).toEqual(new Date(2026, 7, 30, 23, 59, 59, 999));
    expect(params.category).toEqual(['FOOD']);
  });

  it('leaves a missing side unbounded', () => {
    const params = toFetchParams(parseTransactionQuery('start:2026-08-01'));
    expect(params.startDate).toEqual(new Date(2026, 7, 1));
    expect(params.endDate).toBeUndefined();
  });

  it('maps facets, negation and free text', () => {
    const params = toFetchParams(
      parseTransactionQuery(
        'category:food,travel -behavior:fixed -type:income source:cash coffee'
      )
    );
    expect(params).toMatchObject({
      category: ['FOOD', 'TRAVEL'],
      excludeBehavior: ['FIXED'],
      excludeType: ['INCOME'],
      source: ['cash'],
      search: 'coffee',
    });
    expect(params.behavior).toBeUndefined();
    expect(params.excludeCategory).toBeUndefined();
  });

  it('omits empty filters', () => {
    const params = toFetchParams(parseTransactionQuery(''));
    expect(params.search).toBeUndefined();
    expect(params.category).toBeUndefined();
  });
});
