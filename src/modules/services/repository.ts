import 'server-only';
import { createSupabasePublicClient } from '@/lib/supabase/public';
import { logger } from '@/lib/logger';
import type { PublicServiceItem } from './types';

export const PLACEHOLDER_SERVICES: PublicServiceItem[] = [
  {
    id: 'demo-svc-local',
    name: 'Local Pune Travel',
    slug: 'local-travel',
    shortDescription: 'Point-to-point and hourly local cab requests within Pune (Placeholder).',
    description:
      'Flexible cab requests for errands, business meetings, family visits, and city travel across Pune.',
    iconName: 'MapPin',
    sortOrder: 1,
  },
  {
    id: 'demo-svc-outstation',
    name: 'Outstation Trips',
    slug: 'outstation',
    shortDescription: 'Intercity travel requests across Maharashtra and neighbouring states (Placeholder).',
    description:
      'Comfortable multi-city and weekend highway trips coordinated directly with our operations team.',
    iconName: 'Compass',
    sortOrder: 2,
  },
  {
    id: 'demo-svc-airport',
    name: 'Airport Transfers',
    slug: 'airport-transfer',
    shortDescription: 'Scheduled pickups and drops for Pune & Mumbai airports (Placeholder).',
    description:
      'Share your flight number and arrival schedule so our team can align pickup timing accurately.',
    iconName: 'Plane',
    sortOrder: 3,
  },
  {
    id: 'demo-svc-roundtrip',
    name: 'One-Way & Round Trips',
    slug: 'round-trip',
    shortDescription: 'Single-direction drops or return itineraries confirmed upfront (Placeholder).',
    description:
      'Choose one-way or multi-day round trips with transparent INR fare quotes discussed before confirmation.',
    iconName: 'Repeat',
    sortOrder: 4,
  },
];

export async function fetchPublishedServices(): Promise<PublicServiceItem[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return PLACEHOLDER_SERVICES;
  }

  const { data, error } = await supabase
    .from('services')
    .select('id, name, slug, short_description, description, icon_name, sort_order')
    .eq('is_published', true)
    .order('sort_order', { ascending: true });

  if (error) {
    logger.warn('services.fetch_failed', { code: error.code, message: error.message });
    return PLACEHOLDER_SERVICES;
  }

  return (data ?? []).map((row) => ({
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    shortDescription: row.short_description ? String(row.short_description) : null,
    description: row.description ? String(row.description) : null,
    iconName: row.icon_name ? String(row.icon_name) : null,
    sortOrder: Number(row.sort_order ?? 0),
  }));
}
