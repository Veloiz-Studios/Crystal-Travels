import 'server-only';
import { requireAdminSession } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { AppError } from '@/lib/errors';
import { logAdminAction } from '@/modules/audit/service';
import { recordPaymentSchema } from './schemas';

export async function recordManualPaymentService(rawInput: unknown) {
  const session = await requireAdminSession();
  const parsed = recordPaymentSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError({
      code: 'VALIDATION_ERROR',
      statusCode: 422,
      safeMessage: 'Please review payment amount, method, and date.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    });
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('payment_records')
    .insert({
      booking_id: parsed.data.bookingId,
      amount_inr: parsed.data.amountInr,
      method: parsed.data.method,
      paid_on: parsed.data.paidOn,
      notes: parsed.data.notes ?? null,
      recorded_by: session.userId,
    })
    .select('id')
    .single();

  if (error || !data) {
    throw new AppError({
      code: 'INTERNAL_ERROR',
      statusCode: 500,
      safeMessage: 'Unable to record manual payment entry.',
    });
  }

  await logAdminAction({
    actorId: session.userId,
    action: 'MANUAL_PAYMENT_RECORDED',
    entity: 'payment_records',
    entityId: String(data.id),
    metadata: {
      booking_id: parsed.data.bookingId,
      amount_inr: parsed.data.amountInr,
      method: parsed.data.method,
    },
  });
}
