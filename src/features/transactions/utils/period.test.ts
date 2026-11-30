import { describe, expect, it } from 'vitest';

import { formatPeriod, presetPeriod } from './period';

const today = new Date(2026, 0, 15);

describe('presetPeriod', () => {
  it('covers whole months and years', () => {
    expect(presetPeriod('thisMonth', today)).toEqual({
      start: '2026-01-01',
      end: '2026-01-31',
    });
    expect(presetPeriod('lastMonth', today)).toEqual({
      start: '2025-12-01',
      end: '2025-12-31',
    });
    expect(presetPeriod('thisYear', today)).toEqual({
      start: '2026-01-01',
      end: '2026-12-31',
    });
    expect(presetPeriod('allTime', today)).toEqual({});
  });
});

describe('formatPeriod', () => {
  const label = (start?: string, end?: string) =>
    formatPeriod({ start, end }, 'en-GB', 'All time');

  it('names a whole month or year, otherwise the two days', () => {
    expect(label('2026-12-01', '2026-12-31')).toBe('Dec 2026');
    expect(label('2026-01-01', '2026-12-31')).toBe('2026');
    expect(label('2026-12-01', '2026-12-12')).toBe('1 Dec – 12 Dec');
  });

  it('handles open sides', () => {
    expect(label()).toBe('All time');
    expect(label('2026-12-01')).toBe('1 Dec –');
    expect(label(undefined, '2026-12-12')).toBe('– 12 Dec');
  });
});
