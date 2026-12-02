import 'server-only';
import { z } from 'zod';
import { requireAdminSession } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { resolvePublicStorageUrl } from '@/lib/supabase/public';
import { deletePublicMediaFile, uploadPublicMediaFile } from '@/integrations/storage';
import { AppError } from '@/lib/errors';
import { logAdminAction } from '@/modules/audit/service';

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const serviceSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().regex(slugRegex, 'Slug must be lowercase hyphenated (e.g. local-travel)'),
  shortDescription: z.string().trim().max(300).optional(),
  description: z.string().trim().max(1500).optional(),
  iconName: z.string().trim().max(40).optional(),
  isPublished: z.boolean().default(false),
  sortOrder: z.coerce.number().int().default(0),
});

const destinationSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().regex(slugRegex),
  description: z.string().trim().max(1200).optional(),
  isPublished: z.boolean().default(false),
  sortOrder: z.coerce.number().int().default(0),
});

const packageSchema = z.object({
  id: z.string().uuid().optional(),
  destinationId: z.string().uuid().optional().or(z.literal('')),
  name: z.string().trim().min(2).max(140),
  slug: z.string().trim().regex(slugRegex),
  description: z.string().trim().max(2000).optional(),
  durationLabel: z.string().trim().max(80).optional(),
  startingPriceInr: z.coerce.number().int().nonnegative().nullable().optional(),
  isPublished: z.boolean().default(false),
  sortOrder: z.coerce.number().int().default(0),
});

const testimonialSchema = z.object({
  authorName: z.string().trim().min(2).max(120),
  body: z.string().trim().min(10).max(1000),
  source: z.string().trim().max(80).optional(),
  isPublished: z.boolean().default(false),
});

export async function getAdminCmsOverview() {
  await requireAdminSession(['OWNER', 'ADMIN']);
  const supabase = await createSupabaseServerClient();

  const [servicesRes, destsRes, pkgsRes, galleryRes, testimonialsRes] = await Promise.all([
    supabase.from('services').select('*').order('sort_order', { ascending: true }),
    supabase.from('destinations').select('*').order('sort_order', { ascending: true }),
    supabase
      .from('tour_packages')
      .select('*, destinations(name)')
      .order('sort_order', { ascending: true }),
    supabase.from('gallery_items').select('*').order('sort_order', { ascending: true }),
    supabase.from('testimonials').select('*').order('sort_order', { ascending: true }),
  ]);

  return {
    services: servicesRes.data ?? [],
    destinations: destsRes.data ?? [],
    packages: pkgsRes.data ?? [],
    gallery: (galleryRes.data ?? []).map((g) => ({
      ...g,
      imageUrl: resolvePublicStorageUrl(g.storage_path ? String(g.storage_path) : null),
    })),
    testimonials: testimonialsRes.data ?? [],
  };
}

export async function upsertServiceCms(rawInput: unknown) {
  const session = await requireAdminSession(['OWNER', 'ADMIN']);
  const parsed = serviceSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError({
      code: 'VALIDATION_ERROR',
      statusCode: 422,
      safeMessage: 'Invalid service fields (check slug format e.g. local-travel).',
    });
  }

  const supabase = await createSupabaseServerClient();
  const payload = {
    name: parsed.data.name,
    slug: parsed.data.slug,
    short_description: parsed.data.shortDescription || null,
    description: parsed.data.description || null,
    icon_name: parsed.data.iconName || 'MapPin',
    is_published: parsed.data.isPublished,
    sort_order: parsed.data.sortOrder,
  };

  if (parsed.data.id) {
    const { error } = await supabase.from('services').update(payload).eq('id', parsed.data.id);
    if (error) throw new AppError({ code: 'CONFLICT', statusCode: 409, safeMessage: error.message });
  } else {
    const { error } = await supabase.from('services').insert(payload);
    if (error) throw new AppError({ code: 'CONFLICT', statusCode: 409, safeMessage: error.message });
  }

  await logAdminAction({
    actorId: session.userId,
    action: 'CMS_SERVICE_SAVED',
    entity: 'services',
    entityId: parsed.data.slug,
  });
}

export async function upsertDestinationCms(rawInput: unknown) {
  const session = await requireAdminSession(['OWNER', 'ADMIN']);
  const parsed = destinationSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError({
      code: 'VALIDATION_ERROR',
      statusCode: 422,
      safeMessage: 'Invalid destination fields.',
    });
  }

  const supabase = await createSupabaseServerClient();
  const payload = {
    name: parsed.data.name,
    slug: parsed.data.slug,
    description: parsed.data.description || null,
    is_published: parsed.data.isPublished,
    sort_order: parsed.data.sortOrder,
  };

  const { error } = parsed.data.id
    ? await supabase.from('destinations').update(payload).eq('id', parsed.data.id)
    : await supabase.from('destinations').insert(payload);

  if (error) throw new AppError({ code: 'CONFLICT', statusCode: 409, safeMessage: error.message });

  await logAdminAction({
    actorId: session.userId,
    action: 'CMS_DESTINATION_SAVED',
    entity: 'destinations',
    entityId: parsed.data.slug,
  });
}

export async function upsertPackageCms(rawInput: unknown) {
  const session = await requireAdminSession(['OWNER', 'ADMIN']);
  const parsed = packageSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError({
      code: 'VALIDATION_ERROR',
      statusCode: 422,
      safeMessage: 'Invalid tour package fields.',
    });
  }

  const supabase = await createSupabaseServerClient();
  const payload = {
    destination_id: parsed.data.destinationId || null,
    name: parsed.data.name,
    slug: parsed.data.slug,
    description: parsed.data.description || null,
    duration_label: parsed.data.durationLabel || null,
    starting_price_inr: parsed.data.startingPriceInr ?? null,
    is_published: parsed.data.isPublished,
    sort_order: parsed.data.sortOrder,
  };

  const { error } = parsed.data.id
    ? await supabase.from('tour_packages').update(payload).eq('id', parsed.data.id)
    : await supabase.from('tour_packages').insert(payload);

  if (error) throw new AppError({ code: 'CONFLICT', statusCode: 409, safeMessage: error.message });

  await logAdminAction({
    actorId: session.userId,
    action: 'CMS_PACKAGE_SAVED',
    entity: 'tour_packages',
    entityId: parsed.data.slug,
  });
}

export async function uploadGalleryItemCms(params: {
  file: File;
  caption?: string;
  category: 'VEHICLE' | 'TOUR' | 'DESTINATION' | 'BUSINESS';
  isPublished: boolean;
}) {
  const session = await requireAdminSession(['OWNER', 'ADMIN']);
  const path = await uploadPublicMediaFile({ folder: 'gallery', file: params.file });

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('gallery_items')
    .insert({
      storage_path: path,
      caption: params.caption?.trim() || null,
      category: params.category,
      is_published: params.isPublished,
    })
    .select('id')
    .single();

  if (error || !data) {
    await deletePublicMediaFile(path);
    throw new AppError({
      code: 'INTERNAL_ERROR',
      statusCode: 500,
      safeMessage: 'Failed to save gallery metadata.',
    });
  }

  await logAdminAction({
    actorId: session.userId,
    action: 'CMS_GALLERY_ADDED',
    entity: 'gallery_items',
    entityId: String(data.id),
  });
}

export async function deleteGalleryItemCms(id: string) {
  const session = await requireAdminSession(['OWNER', 'ADMIN']);
  const supabase = await createSupabaseServerClient();

  const { data } = await supabase
    .from('gallery_items')
    .select('storage_path')
    .eq('id', id)
    .single();

  await supabase.from('gallery_items').delete().eq('id', id);
  if (data?.storage_path) {
    await deletePublicMediaFile(String(data.storage_path));
  }

  await logAdminAction({
    actorId: session.userId,
    action: 'CMS_GALLERY_DELETED',
    entity: 'gallery_items',
    entityId: id,
  });
}

export async function addTestimonialCms(rawInput: unknown) {
  const session = await requireAdminSession(['OWNER', 'ADMIN']);
  const parsed = testimonialSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError({
      code: 'VALIDATION_ERROR',
      statusCode: 422,
      safeMessage: 'Author name and review body are required.',
    });
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('testimonials')
    .insert({
      author_name: parsed.data.authorName,
      body: parsed.data.body,
      source: parsed.data.source || null,
      is_published: parsed.data.isPublished,
    })
    .select('id')
    .single();

  if (error || !data) {
    throw new AppError({
      code: 'INTERNAL_ERROR',
      statusCode: 500,
      safeMessage: 'Failed to save testimonial.',
    });
  }

  await logAdminAction({
    actorId: session.userId,
    action: 'CMS_TESTIMONIAL_ADDED',
    entity: 'testimonials',
    entityId: String(data.id),
  });
}

export async function toggleCmsPublished(
  table: 'services' | 'destinations' | 'tour_packages' | 'gallery_items' | 'testimonials',
  id: string,
  nextPublished: boolean,
) {
  const session = await requireAdminSession(['OWNER', 'ADMIN']);
  const supabase = await createSupabaseServerClient();

  const { error } = await supabase
    .from(table)
    .update({ is_published: nextPublished })
    .eq('id', id);

  if (error) {
    throw new AppError({
      code: 'INTERNAL_ERROR',
      statusCode: 500,
      safeMessage: 'Unable to update publication status.',
    });
  }

  await logAdminAction({
    actorId: session.userId,
    action: 'CMS_PUBLISH_TOGGLED',
    entity: table,
    entityId: id,
    metadata: { is_published: nextPublished },
  });
}
