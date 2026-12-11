import { afterAll, describe, expect, it } from 'vitest';

import {
  buildMonthGrid,
  formatCompactAmount,
  formatSpend,
  heatLevel,
  heatThresholds,
  heatWindow,
  monthRange,
  toDayKey,
} from './spendCalendar';

const originalTz = process.env.TZ;
afterAll(() => {
  process.env.TZ = originalTz;
});

describe.each(['Asia/Ho_Chi_Minh', 'America/New_York'])(
  'spendCalendar dates in %s',
  tz => {
    const inZone = <T>(run: () => T): T => {
      process.env.TZ = tz;
      return run();
    };

    it('toDayKey uses the local day', () => {
      inZone(() => {
        expect(toDayKey(new Date(2026, 11, 1, 0, 47))).toBe('2026-12-01');
        expect(toDayKey(new Date(2026, 11, 1, 23, 59))).toBe('2026-12-01');
      });
    });

    it('heatWindow spans 12 month-aligned months', () => {
      inZone(() => {
        expect(heatWindow(new Date(2026, 11, 9))).toEqual({
          from: '2026-01-01',
          to: '2026-12-09',
        });
        expect(heatWindow(new Date(2026, 2, 15))).toEqual({
          from: '2025-04-01',
          to: '2026-03-15',
        });
      });
    });

    it('monthRange ends at today for the current month only', () => {
      inZone(() => {
        const today = new Date(2026, 11, 9);
        expect(monthRange(2026, 11, today)).toEqual({
          from: '2026-12-01',
          to: '2026-12-09',
        });
        expect(monthRange(2026, 1, today)).toEqual({
          from: '2026-02-01',
          to: '2026-02-28',
        });
      });
    });

    it('buildMonthGrid is Monday-first', () => {
      inZone(() => {
        const dec = buildMonthGrid(2026, 11);
        expect(dec).toHaveLength(5);
        expect(dec[0]).toEqual([
          null,
          { day: 1 },
          { day: 2 },
          { day: 3 },
          { day: 4 },
          { day: 5 },
          { day: 6 },
        ]);
        const feb = buildMonthGrid(2026, 1); // starts on a Sunday
        expect(feb[0][6]).toEqual({ day: 1 });
        expect(feb[0].slice(0, 6).every(s => s === null)).toBe(true);
        expect(feb).toHaveLength(5);
      });
    });
  }
);

describe('heat levels', () => {
  const amounts = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  it('computes quintile thresholds of non-zero amounts', () => {
    expect(heatThresholds([0, ...amounts, 0])).toEqual([3, 5, 7, 9]);
    expect(heatThresholds([])).toEqual([0, 0, 0, 0]);
    expect(heatThresholds([0, 0])).toEqual([0, 0, 0, 0]);
  });

  it('maps amounts to levels', () => {
    const th = heatThresholds(amounts);
    expect(heatLevel(0, th)).toBe(0);
    expect(heatLevel(1, th)).toBe(1);
    expect(heatLevel(3, th)).toBe(2);
    expect(heatLevel(7, th)).toBe(4);
    expect(heatLevel(10, th)).toBe(5);
  });
});

describe('formatters', () => {
  it('formatCompactAmount', () => {
    expect(formatCompactAmount(950)).toBe('950');
    expect(formatCompactAmount(285000)).toBe('285k');
    expect(formatCompactAmount(1200000)).toBe('1.2M');
    expect(formatCompactAmount(8500000)).toBe('8.5M');
    expect(formatCompactAmount(1000000)).toBe('1M');
    expect(formatCompactAmount(2500000000)).toBe('2.5B');
  });

  it('formatSpend uses the given currency', () => {
    expect(formatSpend(32500000, 'VND', 'en-US')).toBe('₫32,500,000');
    expect(formatSpend(1234.5, 'USD', 'en-US')).toBe('$1,234.50');
  });
});
