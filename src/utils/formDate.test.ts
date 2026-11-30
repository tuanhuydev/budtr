import { afterAll, describe, expect, it } from 'vitest';

import { fromDateInput, toDateInput } from './formDate';

const originalTz = process.env.TZ;
afterAll(() => {
  process.env.TZ = originalTz;
});

describe.each(['Asia/Ho_Chi_Minh', 'America/New_York'])(
  'formDate in %s',
  tz => {
    const inZone = <T>(run: () => T): T => {
      process.env.TZ = tz;
      return run();
    };

    it('uses the local day just after midnight', () => {
      inZone(() => {
        expect(toDateInput(new Date(2026, 11, 1, 0, 47))).toBe('2026-12-01');
      });
    });

    it('saves a picked day on that day, locally and in UTC', () => {
      inZone(() => {
        const saved = fromDateInput('2026-12-01');
        expect(toDateInput(saved)).toBe('2026-12-01');
        expect(saved.startsWith('2026-12-01')).toBe(true);
      });
    });

    it('keeps the original time when the day is unchanged', () => {
      inZone(() => {
        const original = new Date(2026, 11, 1, 0, 47).toISOString();
        expect(fromDateInput(toDateInput(original), original)).toBe(original);
        expect(fromDateInput('2026-12-02', original)).not.toBe(original);
      });
    });
  }
);
