'use server';

import { revalidatePath } from 'next/cache';
import { toSafeErrorPayload } from '@/lib/errors';
import { assignResourcesService, releaseAssignmentService } from './service';
import type { AdminMutationState } from '@/modules/bookings/actions';

function toIstIso(local: string): string {
  return local.includes('+') || local.endsWith('Z') ? local : `${local}:00+05:30`;
}

export async function assignBookingResourcesAction(
  _prev: AdminMutationState,
  formData: FormData,
): Promise<AdminMutationState> {
  const bookingId = String(formData.get('bookingId') ?? '');
  try {
    await assignResourcesService({
      bookingId,
      driverId: String(formData.get('driverId') ?? ''),
      vehicleId: String(formData.get('vehicleId') ?? ''),
      windowStart: toIstIso(String(formData.get('windowStart') ?? '')),
      windowEnd: toIstIso(String(formData.get('windowEnd') ?? '')),
      overrideReason: formData.get('overrideReason')
        ? String(formData.get('overrideReason'))
        : undefined,
    });

    revalidatePath('/admin');
    revalidatePath('/admin/bookings');
    revalidatePath(`/admin/bookings/${bookingId}`);
    return { ok: true, message: 'Driver and vehicle assigned.' };
  } catch (err) {
    return { error: toSafeErrorPayload(err).body.error.message };
  }
}

export async function releaseAssignmentAction(
  _prev: AdminMutationState,
  formData: FormData,
): Promise<AdminMutationState> {
  const bookingId = String(formData.get('bookingId') ?? '');
  const assignmentId = String(formData.get('assignmentId') ?? '');
  try {
    await releaseAssignmentService(assignmentId, bookingId);
    revalidatePath(`/admin/bookings/${bookingId}`);
    return { ok: true, message: 'Assignment released.' };
  } catch (err) {
    return { error: toSafeErrorPayload(err).body.error.message };
  }
}
