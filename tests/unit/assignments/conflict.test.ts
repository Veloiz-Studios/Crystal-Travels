import { describe, expect, it } from 'vitest';
import {
  computeDefaultAssignmentWindow,
  parsePgTstzRange,
  windowsOverlap,
} from '@/modules/assignments/conflict';

describe('assignment conflict window math', () => {
  it('detects overlapping and non-overlapping intervals accurately', () => {
    const a = {
      start: new Date('2026-12-03T10:00:00+05:30'),
      end: new Date('2026-12-03T14:00:00+05:30'),
    };
    const overlap = {
      start: new Date('2026-12-03T13:00:00+05:30'),
      end: new Date('2026-12-03T16:00:00+05:30'),
    };
    const adjacent = {
      start: new Date('2026-12-03T14:00:00+05:30'),
      end: new Date('2026-12-03T17:00:00+05:30'),
    };

    expect(windowsOverlap(a, overlap)).toBe(true);
    expect(windowsOverlap(a, adjacent)).toBe(false);
  });

  it('parses Postgres tstzrange and computes defaults for trips without returnAt', () => {
    const parsed = parsePgTstzRange('["2026-12-03 04:30:00+00","2026-12-03 08:30:00+00")');
    expect(parsed).not.toBeNull();
    expect(parsed?.start.toISOString()).toBe('2026-12-03T04:30:00.000Z');

    const win = computeDefaultAssignmentWindow({
      pickupAt: '2026-12-03T10:00:00+05:30',
      tripType: 'LOCAL',
    });
    expect(win.end.getTime() - win.start.getTime()).toBe(4 * 60 * 60 * 1000);
  });
});
