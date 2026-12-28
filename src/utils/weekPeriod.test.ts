import { describe, expect, it } from 'vitest';

import { getPeriodRange } from './period';

describe('week period', () => {
  it.each([
    ['Monday', new Date(2026, 11, 21, 0, 30)],
    ['Sunday', new Date(2026, 11, 27, 23, 30)],
  ])('runs Monday to Sunday when today is a %s', (_, today) => {
    const { start, end } = getPeriodRange('week', today);
    expect(start).toEqual(new Date(2026, 11, 21));
    expect(end).toEqual(new Date(2026, 11, 27, 23, 59, 59, 999));
  });
});
