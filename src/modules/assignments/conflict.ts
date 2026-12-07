export interface TimeWindow {
  start: Date;
  end: Date;
}

const DEFAULT_TRIP_DURATION_MS: Record<string, number> = {
  LOCAL: 4 * 60 * 60 * 1000,
  AIRPORT: 3 * 60 * 60 * 1000,
  ONE_WAY: 6 * 60 * 60 * 1000,
  ROUND_TRIP: 12 * 60 * 60 * 1000,
  OUTSTATION: 24 * 60 * 60 * 1000,
};

const BUFFER_MS = 30 * 60 * 1000;

/**
 * Computes a sensible default assignment window from trip dates/estimates.
 * Admin can adjust start/end explicitly in the UI.
 */
export function computeDefaultAssignmentWindow(params: {
  pickupAt: string;
  returnAt?: string | null;
  tripType: string;
  estDurationS?: number | null;
}): TimeWindow {
  const start = new Date(params.pickupAt);
  if (params.returnAt) {
    const ret = new Date(params.returnAt);
    if (ret.getTime() > start.getTime()) {
      return { start, end: new Date(ret.getTime() + BUFFER_MS) };
    }
  }

  const estimatedMs =
    typeof params.estDurationS === 'number' && params.estDurationS > 0
      ? params.estDurationS * 1000 + BUFFER_MS
      : (DEFAULT_TRIP_DURATION_MS[params.tripType] ?? 4 * 60 * 60 * 1000);

  return {
    start,
    end: new Date(start.getTime() + estimatedMs),
  };
}

export function windowsOverlap(a: TimeWindow, b: TimeWindow): boolean {
  return a.start.getTime() < b.end.getTime() && b.start.getTime() < a.end.getTime();
}

export function parsePgTstzRange(rangeStr: string): TimeWindow | null {
  // Expected format from Postgres: ["2026-12-03 04:30:00+00","2026-12-03 08:30:00+00")
  const match = /^[\[(]"?([^",]+)"?,"?([^"\])]+)"?[\])]$/.exec(rangeStr.trim());
  if (!match || !match[1] || !match[2]) return null;
  const start = new Date(match[1]);
  const end = new Date(match[2]);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null;
  return { start, end };
}
