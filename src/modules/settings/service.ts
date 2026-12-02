import 'server-only';
import { z } from 'zod';
import { DEFAULT_PUBLIC_SITE_SETTINGS } from './defaults';
import { fetchRawPublicSettings } from './repository';
import {
  aboutContentSchema,
  brandTokensSchema,
  homepageHeroSchema,
  publicProfileSchema,
  tripTypeConfigSchema,
  type PublicSiteSettings,
} from './types';

function parseOrFallback<T>(schema: z.ZodType<T>, raw: unknown, fallback: T): T {
  if (raw === undefined || raw === null) return fallback;
  const parsed = schema.safeParse(raw);
  return parsed.success ? parsed.data : fallback;
}

export async function getPublicSiteSettings(): Promise<PublicSiteSettings> {
  const raw = await fetchRawPublicSettings();

  return {
    publicProfile: parseOrFallback(
      publicProfileSchema,
      raw.public_profile,
      DEFAULT_PUBLIC_SITE_SETTINGS.publicProfile,
    ),
    brandTokens: parseOrFallback(
      brandTokensSchema,
      raw.brand_tokens,
      DEFAULT_PUBLIC_SITE_SETTINGS.brandTokens,
    ),
    tripTypes: parseOrFallback(
      z.array(tripTypeConfigSchema),
      raw.trip_types,
      DEFAULT_PUBLIC_SITE_SETTINGS.tripTypes,
    ).filter((t) => t.enabled),
    homepageHero: parseOrFallback(
      homepageHeroSchema,
      raw.homepage_hero,
      DEFAULT_PUBLIC_SITE_SETTINGS.homepageHero,
    ),
    aboutContent: parseOrFallback(
      aboutContentSchema,
      raw.about_content,
      DEFAULT_PUBLIC_SITE_SETTINGS.aboutContent,
    ),
  };
}
