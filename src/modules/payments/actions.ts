'use server';

import { revalidatePath } from 'next/cache';
import { toSafeErrorPayload } from '@/lib/errors';
import { recordManualPaymentService } from './service';
import type { AdminMutationState } from '@/modules/bookings/actions';

export async function recordManualPaymentAction(
  _prev: AdminMutationState,
  formData: FormData,
): Promise<AdminMutationState> {
  const bookingId = String(formData.get('bookingId') ?? '');
  try {
    await recordManualPaymentService({
      bookingId,
      amountInr: formData.get('amountInr'),
      method: formData.get('method'),
      paidOn: formData.get('paidOn'),
      notes: formData.get('notes') ? String(formData.get('notes')) : undefined,
    });

    revalidatePath('/admin/bookings');
    revalidatePath(`/admin/bookings/${bookingId}`);
    return { ok: true, message: 'Manual payment recorded.' };
  } catch (err) {
    return { error: toSafeErrorPayload(err).body.error.message };
  }
}
