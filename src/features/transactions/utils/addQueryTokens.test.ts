import { describe, expect, it } from 'vitest';

import { addQueryTokens } from './addQueryTokens';
import { defaultDateTokens } from './defaultDateTokens';

describe('addQueryTokens', () => {
  const month = defaultDateTokens(new Date(2026, 11, 15));

  it('starts with the whole current month', () => {
    expect(month).toEqual(['start:2026-12-01', 'end:2026-12-31']);
  });

  it('replaces the bound with the same key', () => {
    expect(addQueryTokens(month, ['end:2026-12-12'])).toEqual([
      'start:2026-12-01',
      'end:2026-12-12',
    ]);
  });

  it('keeps existing bounds for other or invalid tokens', () => {
    expect(addQueryTokens(month, ['category:food', 'end:nope'])).toEqual([
      ...month,
      'category:food',
      'end:nope',
    ]);
  });
});
