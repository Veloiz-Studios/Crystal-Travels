'use server';

import { revalidatePath } from 'next/cache';
import { toSafeErrorPayload } from '@/lib/errors';
import { upsertAdminDriver } from './admin-service';
import type { AdminMutationState } from '@/modules/bookings/actions';

export async function upsertDriverAction(
  _prev: AdminMutationState,
  formData: FormData,
): Promise<AdminMutationState> {
  try {
    const id = formData.get('id') ? String(formData.get('id')) : undefined;
    await upsertAdminDriver({
      id,
      fullName: String(formData.get('fullName') ?? ''),
      phone: String(formData.get('phone') ?? ''),
      internalCode: formData.get('internalCode')
        ? String(formData.get('internalCode'))
        : undefined,
      licenceInfo: formData.get('licenceInfo') ? String(formData.get('licenceInfo')) : undefined,
      isActive: formData.get('isActive') === 'on' || formData.get('isActive') === 'true',
      isAvailable: formData.get('isAvailable') === 'on' || formData.get('isAvailable') === 'true',
      notes: formData.get('notes') ? String(formData.get('notes')) : undefined,
    });

    revalidatePath('/admin');
    revalidatePath('/admin/drivers');
    return { ok: true, message: id ? 'Driver updated.' : 'Driver added.' };
  } catch (err) {
    return { error: toSafeErrorPayload(err).body.error.message };
  }
}
