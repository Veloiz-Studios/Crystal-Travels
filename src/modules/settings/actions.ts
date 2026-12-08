'use server';

import { revalidatePath } from 'next/cache';
import { toSafeErrorPayload } from '@/lib/errors';
import {
  createAdminUserOwnerOnly,
  toggleAdminUserActiveOwnerOnly,
  updateBusinessSettingOwnerOnly,
} from './admin-service';
import type { AdminMutationState } from '@/modules/bookings/actions';

export async function updatePublicProfileAction(
  _prev: AdminMutationState,
  formData: FormData,
): Promise<AdminMutationState> {
  try {
    await updateBusinessSettingOwnerOnly('public_profile', {
      businessName: String(formData.get('businessName') ?? ''),
      isPlaceholder: formData.get('isPlaceholder') === 'on',
      tagline: String(formData.get('tagline') ?? ''),
      address: String(formData.get('address') ?? ''),
      officeLat: Number(formData.get('officeLat')),
      officeLng: Number(formData.get('officeLng')),
      phone: String(formData.get('phone') ?? ''),
      whatsapp: String(formData.get('whatsapp') ?? ''),
      email: String(formData.get('email') ?? ''),
      hours: String(formData.get('hours') ?? ''),
      googleReviewUrl: String(formData.get('googleReviewUrl') ?? '').trim() || undefined,
    });

    await updateBusinessSettingOwnerOnly('brand_tokens', {
      primaryColor: String(formData.get('primaryColor') ?? '#0c2d48'),
      accentColor: String(formData.get('accentColor') ?? '#d97706'),
    });

    revalidatePath('/', 'layout');
    revalidatePath('/about');
    revalidatePath('/contact');
    revalidatePath('/admin/settings');
    return { ok: true, message: 'Business settings and brand colors saved.' };
  } catch (err) {
    return { error: toSafeErrorPayload(err).body.error.message };
  }
}

export async function createAdminUserAction(
  _prev: AdminMutationState,
  formData: FormData,
): Promise<AdminMutationState> {
  try {
    await createAdminUserOwnerOnly({
      email: String(formData.get('email') ?? ''),
      password: String(formData.get('password') ?? ''),
      fullName: String(formData.get('fullName') ?? ''),
      role: String(formData.get('role') ?? 'OPERATIONS'),
    });
    revalidatePath('/admin/settings');
    return { ok: true, message: 'Administrator account created.' };
  } catch (err) {
    return { error: toSafeErrorPayload(err).body.error.message };
  }
}

export async function toggleAdminUserActiveAction(formData: FormData): Promise<void> {
  const id = String(formData.get('id') ?? '');
  const nextActive = formData.get('nextActive') === 'true';
  if (!id) return;
  await toggleAdminUserActiveOwnerOnly(id, nextActive);
  revalidatePath('/admin/settings');
}
