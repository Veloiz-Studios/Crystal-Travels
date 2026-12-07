import 'server-only';
import { createSupabasePublicClient } from '@/lib/supabase/public';
import { logger } from '@/lib/logger';

const PUBLIC_SETTING_KEYS = [
  'public_profile',
  'brand_tokens',
  'trip_types',
  'homepage_hero',
  'about_content',
] as const;

export async function fetchRawPublicSettings(): Promise<Record<string, unknown>> {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return {};
  }

  const { data, error } = await supabase
    .from('business_settings')
    .select('key, value')
    .in('key', [...PUBLIC_SETTING_KEYS]);

  if (error) {
    logger.warn('settings.fetch_failed', { code: error.code, message: error.message });
    return {};
  }

  const mapped: Record<string, unknown> = {};
  for (const row of data ?? []) {
    if (typeof row.key === 'string') {
      mapped[row.key] = row.value;
    }
  }
  return mapped;
}
