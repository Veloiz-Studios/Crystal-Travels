import { z } from 'zod';

export const publicProfileSchema = z.object({
  businessName: z.string().min(1),
  isPlaceholder: z.boolean().default(true),
  tagline: z.string(),
  address: z.string(),
  officeLat: z.number(),
  officeLng: z.number(),
  phone: z.string(),
  whatsapp: z.string(),
  email: z.string().optional(),
  hours: z.string(),
  googleReviewUrl: z.string().optional(),
});

export const brandTokensSchema = z.object({
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#0c2d48'),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#d97706'),
});

export const tripTypeConfigSchema = z.object({
  code: z.string().min(1),
  label: z.string().min(1),
  enabled: z.boolean(),
});

export const homepageHeroSchema = z.object({
  headline: z.string(),
  subheadline: z.string(),
  ctaLabel: z.string(),
});

export const aboutContentSchema = z.object({
  summary: z.string(),
  mission: z.string(),
  values: z.array(
    z.object({
      title: z.string(),
      description: z.string(),
    }),
  ),
  experienceNote: z.string(),
});

export type PublicProfile = z.infer<typeof publicProfileSchema>;
export type BrandTokens = z.infer<typeof brandTokensSchema>;
export type TripTypeConfig = z.infer<typeof tripTypeConfigSchema>;
export type HomepageHero = z.infer<typeof homepageHeroSchema>;
export type AboutContent = z.infer<typeof aboutContentSchema>;

export interface PublicSiteSettings {
  publicProfile: PublicProfile;
  brandTokens: BrandTokens;
  tripTypes: TripTypeConfig[];
  homepageHero: HomepageHero;
  aboutContent: AboutContent;
}
