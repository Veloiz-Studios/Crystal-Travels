import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { getPublicSiteSettings } from '@/modules/settings/service';
import { getPublishedServices } from '@/modules/services/service';
import { getPublicVehicles } from '@/modules/vehicles/service';
import { getPublishedTestimonials } from '@/modules/testimonials/service';

describe('public CMS read services (unconfigured Supabase fallback)', () => {
  it('returns clearly labelled placeholder business settings', async () => {
    const settings = await getPublicSiteSettings();
    expect(settings.publicProfile.businessName).toBe('Crystal Tours & Travels');
    expect(settings.publicProfile.isPlaceholder).toBe(true);
    expect(settings.tripTypes.length).toBeGreaterThan(0);
  });

  it('returns placeholder services and never leaks private registration numbers in fleet', async () => {
    const services = await getPublishedServices();
    expect(services.length).toBeGreaterThan(0);

    const vehicles = await getPublicVehicles();
    expect(vehicles.length).toBeGreaterThan(0);
    for (const v of vehicles) {
      expect('registration_no' in v).toBe(false);
      expect('registrationNo' in v).toBe(false);
    }
  });

  it('returns empty testimonials instead of fabricating fake reviews', async () => {
    const testimonials = await getPublishedTestimonials();
    expect(testimonials).toEqual([]);
  });
});
