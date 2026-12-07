import 'server-only';
import { createSupabasePublicClient, resolvePublicStorageUrl } from '@/lib/supabase/public';
import { logger } from '@/lib/logger';
import type { PublicDestinationItem, PublicPackageItem } from './types';

export const PLACEHOLDER_DESTINATIONS: PublicDestinationItem[] = [
  {
    id: 'dest-lonavala',
    name: 'Lonavala & Khandala',
    slug: 'lonavala-khandala',
    description: 'Popular Sahyadri hill station getaway just 65 km from Pune.',
    imageUrl: null,
    sortOrder: 1,
  },
  {
    id: 'dest-mahabaleshwar',
    name: 'Mahabaleshwar & Panchgani',
    slug: 'mahabaleshwar',
    description: 'Scenic hill station and strawberry-valley weekend retreat from Pune.',
    imageUrl: null,
    sortOrder: 2,
  },
  {
    id: 'dest-shirdi',
    name: 'Shirdi & Shani Shingnapur',
    slug: 'shirdi',
    description: 'Comfortable family pilgrimage trip from Pune with flexible stopovers.',
    imageUrl: null,
    sortOrder: 3,
  },
];

export const PLACEHOLDER_PACKAGES: PublicPackageItem[] = [
  {
    id: 'pkg-lonavala',
    destinationId: 'dest-lonavala',
    destinationName: 'Lonavala & Khandala',
    name: 'Pune to Lonavala & Khandala Day Trip',
    slug: 'lonavala-day-trip',
    description:
      'Same-day round trip covering Tiger Point, Bhushi Dam, and Karla/Bhaja Caves.',
    durationLabel: '1 Day (Same-Day Return)',
    startingPriceInr: null,
    imageUrl: null,
    sortOrder: 1,
  },
  {
    id: 'pkg-mahabaleshwar',
    destinationId: 'dest-mahabaleshwar',
    destinationName: 'Mahabaleshwar & Panchgani',
    name: 'Mahabaleshwar Weekend Getaway',
    slug: 'mahabaleshwar-weekend',
    description:
      'Relaxed multi-day cab itinerary covering Panchgani Table Land, Mapro Garden, and Mahabaleshwar viewpoints.',
    durationLabel: '2 Days · 1 Night',
    startingPriceInr: null,
    imageUrl: null,
    sortOrder: 2,
  },
  {
    id: 'pkg-shirdi',
    destinationId: 'dest-shirdi',
    destinationName: 'Shirdi & Shani Shingnapur',
    name: 'Shirdi Family Pilgrimage Trip',
    slug: 'shirdi-pilgrimage',
    description:
      'Dedicated AC cab for Sai Baba Temple Darshan with optional Shani Shingnapur visit.',
    durationLabel: '1 Day / Custom Schedule',
    startingPriceInr: null,
    imageUrl: null,
    sortOrder: 3,
  },
];

export async function fetchPublishedDestinations(): Promise<PublicDestinationItem[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) return PLACEHOLDER_DESTINATIONS;

  const { data, error } = await supabase
    .from('destinations')
    .select('id, name, slug, description, image_path, sort_order')
    .eq('is_published', true)
    .order('sort_order', { ascending: true });

  if (error) {
    logger.warn('destinations.fetch_failed', { code: error.code, message: error.message });
    return PLACEHOLDER_DESTINATIONS;
  }

  return (data ?? []).map((row) => ({
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    description: row.description ? String(row.description) : null,
    imageUrl: resolvePublicStorageUrl(row.image_path ? String(row.image_path) : null),
    sortOrder: Number(row.sort_order ?? 0),
  }));
}

export async function fetchPublishedPackages(): Promise<PublicPackageItem[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) return PLACEHOLDER_PACKAGES;

  const { data, error } = await supabase
    .from('tour_packages')
    .select(
      'id, destination_id, name, slug, description, duration_label, starting_price_inr, image_path, sort_order, destinations(name)',
    )
    .eq('is_published', true)
    .order('sort_order', { ascending: true });

  if (error) {
    logger.warn('packages.fetch_failed', { code: error.code, message: error.message });
    return PLACEHOLDER_PACKAGES;
  }

  return (data ?? []).map((row) => {
    const destObj = row.destinations as { name?: string } | { name?: string }[] | null;
    const destName = Array.isArray(destObj) ? destObj[0]?.name : destObj?.name;

    return {
      id: String(row.id),
      destinationId: row.destination_id ? String(row.destination_id) : null,
      destinationName: destName ? String(destName) : null,
      name: String(row.name),
      slug: String(row.slug),
      description: row.description ? String(row.description) : null,
      durationLabel: row.duration_label ? String(row.duration_label) : null,
      startingPriceInr:
        typeof row.starting_price_inr === 'number' ? row.starting_price_inr : null,
      imageUrl: resolvePublicStorageUrl(row.image_path ? String(row.image_path) : null),
      sortOrder: Number(row.sort_order ?? 0),
    };
  });
}
