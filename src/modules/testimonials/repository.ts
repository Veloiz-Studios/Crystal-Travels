import 'server-only';
import { createSupabasePublicClient } from '@/lib/supabase/public';
import { logger } from '@/lib/logger';
import type { PublicTestimonialItem } from './types';

/**
 * Only owner-approved genuine testimonials stored in Supabase are returned.
 * Never fabricates placeholder testimonials.
 */
export async function fetchPublishedTestimonials(): Promise<PublicTestimonialItem[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('testimonials')
    .select('id, author_name, body, source, sort_order')
    .eq('is_published', true)
    .order('sort_order', { ascending: true });

  if (error) {
    logger.warn('testimonials.fetch_failed', { code: error.code, message: error.message });
    return [];
  }

  return (data ?? []).map((row) => ({
    id: String(row.id),
    authorName: String(row.author_name),
    body: String(row.body),
    source: row.source ? String(row.source) : null,
    sortOrder: Number(row.sort_order ?? 0),
  }));
}
