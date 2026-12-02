'use server';

import { revalidatePath } from 'next/cache';
import { toSafeErrorPayload } from '@/lib/errors';
import { updateAdminEnquiry } from './admin-service';
import type { AdminMutationState } from '@/modules/bookings/actions';

export async function updateEnquiryAction(
  _prev: AdminMutationState,
  formData: FormData,
): Promise<AdminMutationState> {
  try {
    await updateAdminEnquiry({
      id: String(formData.get('id') ?? ''),
      status: String(formData.get('status') ?? 'CONTACTED'),
      adminNotes: formData.get('adminNotes') ? String(formData.get('adminNotes')) : undefined,
    });
    revalidatePath('/admin');
    revalidatePath('/admin/enquiries');
    return { ok: true, message: 'Enquiry updated.' };
  } catch (err) {
    return { error: toSafeErrorPayload(err).body.error.message };
  }
}
