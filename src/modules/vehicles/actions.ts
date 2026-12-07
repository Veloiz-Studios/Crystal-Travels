'use server';

import { revalidatePath } from 'next/cache';
import { toSafeErrorPayload } from '@/lib/errors';
import { upsertAdminVehicle } from './admin-service';
import type { AdminMutationState } from '@/modules/bookings/actions';

export async function upsertVehicleAction(
  _prev: AdminMutationState,
  formData: FormData,
): Promise<AdminMutationState> {
  try {
    const id = formData.get('id') ? String(formData.get('id')) : undefined;
    const fileEntry = formData.get('photo');
    const photoFile = fileEntry instanceof File && fileEntry.size > 0 ? fileEntry : null;

    await upsertAdminVehicle(
      {
        id,
        name: String(formData.get('name') ?? ''),
        category: String(formData.get('category') ?? ''),
        seats: formData.get('seats'),
        luggageCapacity: formData.get('luggageCapacity')
          ? String(formData.get('luggageCapacity'))
          : undefined,
        hasAc: formData.get('hasAc') ? String(formData.get('hasAc')) : 'unknown',
        registrationNo: formData.get('registrationNo')
          ? String(formData.get('registrationNo'))
          : undefined,
        status: formData.get('status') ? String(formData.get('status')) : 'AVAILABLE',
        isPublic: formData.get('isPublic') === 'on' || formData.get('isPublic') === 'true',
        description: formData.get('description')
          ? String(formData.get('description'))
          : undefined,
        sortOrder: formData.get('sortOrder') ?? 0,
      },
      photoFile,
    );

    revalidatePath('/admin');
    revalidatePath('/admin/vehicles');
    revalidatePath('/fleet');
    revalidatePath('/');
    return { ok: true, message: id ? 'Vehicle updated.' : 'Vehicle added.' };
  } catch (err) {
    return { error: toSafeErrorPayload(err).body.error.message };
  }
}
