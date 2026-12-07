'use server';

import { revalidatePath } from 'next/cache';
import { toSafeErrorPayload } from '@/lib/errors';
import {
  transitionBookingStatusService,
  updateBookingQuoteAndNotesService,
} from './admin-service';

export interface AdminMutationState {
  ok?: boolean;
  message?: string;
  error?: string;
}

export async function transitionBookingStatusAction(
  _prev: AdminMutationState,
  formData: FormData,
): Promise<AdminMutationState> {
  const bookingId = String(formData.get('bookingId') ?? '');
  try {
    const rawFare = formData.get('quotedFareInr');
    const quotedFareInr =
      rawFare && String(rawFare).trim() !== '' ? Number(rawFare) : undefined;

    await transitionBookingStatusService({
      bookingId,
      nextStatus: formData.get('nextStatus'),
      reason: formData.get('reason') ? String(formData.get('reason')) : undefined,
      quotedFareInr,
      adminNotes: formData.get('adminNotes') ? String(formData.get('adminNotes')) : undefined,
    });

    revalidatePath('/admin');
    revalidatePath('/admin/bookings');
    revalidatePath(`/admin/bookings/${bookingId}`);
    return { ok: true, message: 'Booking status updated.' };
  } catch (err) {
    return { error: toSafeErrorPayload(err).body.error.message };
  }
}

export async function updateBookingDetailsAction(
  _prev: AdminMutationState,
  formData: FormData,
): Promise<AdminMutationState> {
  const bookingId = String(formData.get('bookingId') ?? '');
  try {
    const rawFare = formData.get('quotedFareInr');
    const quotedFareInr =
      rawFare !== null && String(rawFare).trim() !== '' ? Number(rawFare) : null;

    await updateBookingQuoteAndNotesService({
      bookingId,
      quotedFareInr,
      adminNotes: String(formData.get('adminNotes') ?? ''),
      classification: formData.get('classification')
        ? String(formData.get('classification'))
        : undefined,
    });

    revalidatePath('/admin');
    revalidatePath('/admin/bookings');
    revalidatePath(`/admin/bookings/${bookingId}`);
    return { ok: true, message: 'Quote and internal notes saved.' };
  } catch (err) {
    return { error: toSafeErrorPayload(err).body.error.message };
  }
}
