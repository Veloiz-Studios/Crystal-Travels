import 'server-only';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { getPublicEnv } from '@/lib/config/env';

/**
 * Cookie-less anonymous Supabase client for public read-only CMS queries.
 * Returns null when Supabase environment variables are not yet configured,
 * allowing callers to fall back to clearly labelled synthetic placeholder data.
 */
export function createSupabasePublicClient(): SupabaseClient | null {
  const env = getPublicEnv();
  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return null;
  }

  return createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export function resolvePublicStorageUrl(path: string | null): string | null {
  if (!path) return null;
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/')) {
    return path;
  }
  const env = getPublicEnv();
  if (!env.NEXT_PUBLIC_SUPABASE_URL) {
    return null;
  }
  const cleanPath = path.replace(/^\/+/, '');
  return `${env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/public-media/${cleanPath}`;
}
