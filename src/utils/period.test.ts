import { afterAll, describe, expect, it } from 'vitest';

import { fromDateInput, parseDateInput } from './formDate';
import { getPeriodRange } from './period';

const originalTz = process.env.TZ;
afterAll(() => {
  process.env.TZ = originalTz;
});

describe.each(['Asia/Ho_Chi_Minh', 'America/New_York'])(
  'custom period in %s',
  tz => {
    const customRange = (from: string, to: string) =>
      getPeriodRange('custom', new Date(2026, 11, 28), {
        startDate: parseDateInput(from),
        endDate: parseDateInput(to),
      });

    it('runs from the start of the first day to the end of the last', () => {
      process.env.TZ = tz;
      const { start, end } = customRange('2026-12-01', '2026-12-26');
      expect(start).toEqual(new Date(2026, 11, 1));
      expect(end).toEqual(new Date(2026, 11, 26, 23, 59, 59, 999));
    });

    it('includes a transaction saved for the last day', () => {
      process.env.TZ = tz;
      const { start, end } = customRange('2026-12-26', '2026-12-26');
      const saved = new Date(fromDateInput('2026-12-26'));
      expect(saved >= start && saved <= end).toBe(true);
    });
  }
);

it('parseDateInput gives null for an empty input', () => {
  expect(parseDateInput('')).toBeNull();
});
