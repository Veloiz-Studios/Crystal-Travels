'use server';

import { revalidatePath } from 'next/cache';
import { toSafeErrorPayload } from '@/lib/errors';
import {
  addTestimonialCms,
  deleteGalleryItemCms,
  toggleCmsPublished,
  uploadGalleryItemCms,
  upsertDestinationCms,
  upsertPackageCms,
  upsertServiceCms,
} from './admin-service';
import type { AdminMutationState } from '@/modules/bookings/actions';

function revalidatePublicCms() {
  revalidatePath('/');
  revalidatePath('/services');
  revalidatePath('/packages');
  revalidatePath('/gallery');
  revalidatePath('/admin/content');
}

export async function saveServiceCmsAction(
  _prev: AdminMutationState,
  formData: FormData,
): Promise<AdminMutationState> {
  try {
    await upsertServiceCms({
      id: formData.get('id') ? String(formData.get('id')) : undefined,
      name: String(formData.get('name') ?? ''),
      slug: String(formData.get('slug') ?? ''),
      shortDescription: String(formData.get('shortDescription') ?? ''),
      description: String(formData.get('description') ?? ''),
      iconName: String(formData.get('iconName') ?? 'MapPin'),
      isPublished: formData.get('isPublished') === 'on',
      sortOrder: formData.get('sortOrder') ?? 0,
    });
    revalidatePublicCms();
    return { ok: true, message: 'Service saved.' };
  } catch (err) {
    return { error: toSafeErrorPayload(err).body.error.message };
  }
}

export async function saveDestinationCmsAction(
  _prev: AdminMutationState,
  formData: FormData,
): Promise<AdminMutationState> {
  try {
    await upsertDestinationCms({
      id: formData.get('id') ? String(formData.get('id')) : undefined,
      name: String(formData.get('name') ?? ''),
      slug: String(formData.get('slug') ?? ''),
      description: String(formData.get('description') ?? ''),
      isPublished: formData.get('isPublished') === 'on',
      sortOrder: formData.get('sortOrder') ?? 0,
    });
    revalidatePublicCms();
    return { ok: true, message: 'Destination saved.' };
  } catch (err) {
    return { error: toSafeErrorPayload(err).body.error.message };
  }
}

export async function savePackageCmsAction(
  _prev: AdminMutationState,
  formData: FormData,
): Promise<AdminMutationState> {
  try {
    const rawPrice = formData.get('startingPriceInr');
    const startingPriceInr =
      rawPrice !== null && String(rawPrice).trim() !== '' ? Number(rawPrice) : null;

    await upsertPackageCms({
      id: formData.get('id') ? String(formData.get('id')) : undefined,
      destinationId: String(formData.get('destinationId') ?? ''),
      name: String(formData.get('name') ?? ''),
      slug: String(formData.get('slug') ?? ''),
      description: String(formData.get('description') ?? ''),
      durationLabel: String(formData.get('durationLabel') ?? ''),
      startingPriceInr,
      isPublished: formData.get('isPublished') === 'on',
      sortOrder: formData.get('sortOrder') ?? 0,
    });
    revalidatePublicCms();
    return { ok: true, message: 'Tour package saved.' };
  } catch (err) {
    return { error: toSafeErrorPayload(err).body.error.message };
  }
}

export async function uploadGalleryAction(
  _prev: AdminMutationState,
  formData: FormData,
): Promise<AdminMutationState> {
  try {
    const file = formData.get('photo');
    if (!(file instanceof File) || file.size === 0) {
      return { error: 'Please select a valid JPEG, PNG, or WebP image file.' };
    }
    const category = String(formData.get('category') ?? 'VEHICLE') as
      | 'VEHICLE'
      | 'TOUR'
      | 'DESTINATION'
      | 'BUSINESS';

    await uploadGalleryItemCms({
      file,
      caption: String(formData.get('caption') ?? ''),
      category,
      isPublished: formData.get('isPublished') === 'on',
    });
    revalidatePublicCms();
    return { ok: true, message: 'Gallery photo uploaded.' };
  } catch (err) {
    return { error: toSafeErrorPayload(err).body.error.message };
  }
}

export async function deleteGalleryAction(formData: FormData): Promise<void> {
  const id = String(formData.get('id') ?? '');
  if (!id) return;
  await deleteGalleryItemCms(id);
  revalidatePublicCms();
}

export async function addTestimonialAction(
  _prev: AdminMutationState,
  formData: FormData,
): Promise<AdminMutationState> {
  try {
    await addTestimonialCms({
      authorName: String(formData.get('authorName') ?? ''),
      body: String(formData.get('body') ?? ''),
      source: String(formData.get('source') ?? ''),
      isPublished: formData.get('isPublished') === 'on',
    });
    revalidatePublicCms();
    return { ok: true, message: 'Testimonial saved.' };
  } catch (err) {
    return { error: toSafeErrorPayload(err).body.error.message };
  }
}

export async function toggleCmsPublishAction(formData: FormData): Promise<void> {
  const table = String(formData.get('table') ?? '') as
    | 'services'
    | 'destinations'
    | 'tour_packages'
    | 'gallery_items'
    | 'testimonials';
  const id = String(formData.get('id') ?? '');
  const nextPublished = formData.get('nextPublished') === 'true';
  if (!table || !id) return;

  await toggleCmsPublished(table, id, nextPublished);
  revalidatePublicCms();
}
