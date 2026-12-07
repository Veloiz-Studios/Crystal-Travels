import 'server-only';
import { createSupabasePublicClient } from '@/lib/supabase/public';
import { logger } from '@/lib/logger';
import type { PublicServiceItem } from './types';

export const PLACEHOLDER_SERVICES: PublicServiceItem[] = [
  {
    id: 'svc-local',
    name: 'Local & Intracity Taxi',
    slug: 'local-travel',
    shortDescription: '24-hour point-to-point rides and local car rentals across Pune & PCMC.',
    description:
      'Flexible cab requests for city commutes, business meetings, family visits, and day errands across Pune.',
    iconName: 'MapPin',
    sortOrder: 1,
  },
  {
    id: 'svc-outstation',
    name: 'Outstation Car Rental',
    slug: 'outstation',
    shortDescription: 'Intercity travel to Mumbai, Lonavala, Mahabaleshwar, Shirdi, Nashik & Goa.',
    description:
      'Comfortable multi-city and weekend highway trips from Pune with experienced drivers.',
    iconName: 'Compass',
    sortOrder: 2,
  },
  {
    id: 'svc-airport',
    name: 'Airport Transfers',
    slug: 'airport-transfer',
    shortDescription: 'Scheduled 24/7 pickups and drops for Pune (PNQ) & Mumbai (BOM) airports.',
    description:
      'Share your flight number and arrival schedule so our team can coordinate timely airport pickup.',
    iconName: 'Plane',
    sortOrder: 3,
  },
  {
    id: 'svc-corporate',
    name: 'Corporate & Monthly Rentals',
    slug: 'corporate-monthly',
    shortDescription: 'Short-term and long-term corporate travel, client visits & employee transport.',
    description:
      'Dedicated chauffeur-driven Sedans, Innova/MUVs, and Force Travellers for corporate events and monthly contracts.',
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
