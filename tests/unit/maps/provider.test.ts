import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { MockMapProvider } from '@/integrations/maps/mock';

describe('MockMapProvider (fallback)', () => {
  const provider = new MockMapProvider();

  it('returns Pune suggestions for single and multi-word queries', async () => {
    const results = await provider.autocomplete('airport');
    expect(results.length).toBeGreaterThan(0);
    expect(results[0]?.label.toLowerCase()).toContain('airport');

    const multiWord = await provider.autocomplete('Pune Airport');
    expect(multiWord.length).toBeGreaterThan(0);
    expect(multiWord[0]?.label).toContain('Pune International Airport');
  });

  it('computes estimated distance, duration, and GeoJSON LineString route', async () => {
    const route = await provider.route(
      { lat: 18.5089, lng: 73.8686 },
      { lat: 18.5822, lng: 73.9197 },
    );
    expect(route).not.toBeNull();
    expect(route?.isEstimate).toBe(true);
    expect(route?.distanceMeters).toBeGreaterThan(5000);
    expect(route?.durationSeconds).toBeGreaterThan(300);
    expect(route?.geometryGeoJson).toContain('LineString');
  });
});
