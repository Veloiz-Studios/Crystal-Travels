import 'server-only';
import { z } from 'zod';
import { requireAdminSession } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { AppError } from '@/lib/errors';
import { logAdminAction } from '@/modules/audit/service';
import { parsePgTstzRange, windowsOverlap } from './conflict';

const assignSchema = z
  .object({
    bookingId: z.string().uuid(),
    driverId: z.string().uuid(),
    vehicleId: z.string().uuid(),
    windowStart: z.string().datetime({ offset: true }),
    windowEnd: z.string().datetime({ offset: true }),
    overrideReason: z.string().trim().max(400).optional(),
  })
  .refine((d) => Date.parse(d.windowEnd) > Date.parse(d.windowStart), {
    path: ['windowEnd'],
    message: 'Assignment end time must be after start time.',
  });

export interface ConflictDetail {
  type: 'DRIVER' | 'VEHICLE';
  bookingId: string;
  bookingReference: string;
  window: string;
}

export async function findSchedulingConflicts(params: {
  bookingId: string;
  driverId: string;
  vehicleId: string;
  windowStart: Date;
  windowEnd: Date;
}): Promise<ConflictDetail[]> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from('booking_assignments')
    .select(
      'booking_id, driver_id, vehicle_id, assignment_window, bookings(reference)',
    )
    .is('released_at', null)
    .neq('booking_id', params.bookingId)
    .or(`driver_id.eq.${params.driverId},vehicle_id.eq.${params.vehicleId}`);

  const conflicts: ConflictDetail[] = [];
  const target = { start: params.windowStart, end: params.windowEnd };

  for (const row of data ?? []) {
    const parsedRange = parsePgTstzRange(String(row.assignment_window));
    if (!parsedRange || !windowsOverlap(target, parsedRange)) continue;

    const bkgObj = row.bookings as { reference?: string } | { reference?: string }[] | null;
    const ref = (Array.isArray(bkgObj) ? bkgObj[0]?.reference : bkgObj?.reference) ?? 'Unknown';

    if (String(row.driver_id) === params.driverId) {
      conflicts.push({
        type: 'DRIVER',
        bookingId: String(row.booking_id),
        bookingReference: String(ref),
        window: String(row.assignment_window),
      });
    }
    if (String(row.vehicle_id) === params.vehicleId) {
      conflicts.push({
        type: 'VEHICLE',
        bookingId: String(row.booking_id),
        bookingReference: String(ref),
        window: String(row.assignment_window),
      });
    }
  }

  return conflicts;
}

export async function assignResourcesService(rawInput: unknown) {
  const session = await requireAdminSession();
  const parsed = assignSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError({
      code: 'VALIDATION_ERROR',
      statusCode: 422,
      safeMessage: 'Invalid driver/vehicle assignment input.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    });
  }

  const { bookingId, driverId, vehicleId, windowStart, windowEnd, overrideReason } = parsed.data;
  const conflicts = await findSchedulingConflicts({
    bookingId,
    driverId,
    vehicleId,
    windowStart: new Date(windowStart),
    windowEnd: new Date(windowEnd),
  });

  const hasOverride = Boolean(overrideReason && overrideReason.trim().length >= 3);
  if (conflicts.length > 0 && !hasOverride) {
    const summary = conflicts
      .map((c) => `${c.type} already assigned to ${c.bookingReference}`)
      .join('; ');
    throw new AppError({
      code: 'ASSIGNMENT_CONFLICT',
      statusCode: 409,
      safeMessage: `Scheduling conflict detected: ${summary}.`,
    });
  }

  if (hasOverride && session.role === 'OPERATIONS') {
    throw new AppError({
      code: 'FORBIDDEN',
      statusCode: 403,
      safeMessage: 'Only ADMIN or OWNER may override a scheduling conflict.',
    });
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.rpc('assign_booking_resources', {
    p_booking_id: bookingId,
    p_driver_id: driverId,
    p_vehicle_id: vehicleId,
    p_window_start: windowStart,
    p_window_end: windowEnd,
    p_override_reason: hasOverride ? overrideReason!.trim() : null,
  });

  if (error) {
    if (error.code === '23P01') {
      throw new AppError({
        code: 'ASSIGNMENT_CONFLICT',
        statusCode: 409,
        safeMessage: 'Driver or vehicle already has an overlapping assignment in that time window.',
      });
    }
    throw new AppError({
      code: 'INTERNAL_ERROR',
      statusCode: 500,
      safeMessage: error.message || 'Unable to assign driver and vehicle.',
    });
  }
}

export async function releaseAssignmentService(assignmentId: string, bookingId: string) {
  const session = await requireAdminSession();
  const supabase = await createSupabaseServerClient();

  const { error } = await supabase
    .from('booking_assignments')
    .update({ released_at: new Date().toISOString() })
    .eq('id', assignmentId)
    .is('released_at', null);

  if (error) {
    throw new AppError({
      code: 'INTERNAL_ERROR',
      statusCode: 500,
      safeMessage: 'Unable to release assignment.',
    });
  }

  await logAdminAction({
    actorId: session.userId,
    action: 'ASSIGNMENT_RELEASED',
    entity: 'booking_assignments',
    entityId: assignmentId,
    metadata: { booking_id: bookingId },
  });
}
