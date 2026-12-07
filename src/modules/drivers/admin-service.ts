import 'server-only';
import { z } from 'zod';
import { requireAdminSession } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { normalizeIndianPhone } from '@/lib/utils/phone';
import { AppError } from '@/lib/errors';
import { logAdminAction } from '@/modules/audit/service';

export interface AdminDriverItem {
  id: string;
  fullName: string;
  phone: string;
  internalCode: string | null;
  licenceInfo: string | null;
  isActive: boolean;
  isAvailable: boolean;
  notes: string | null;
  createdAt: string;
}

const driverSchema = z.object({
  id: z.string().uuid().optional(),
  fullName: z.string().trim().min(2).max(120),
  phone: z
    .string()
    .trim()
    .transform((v, ctx) => {
      const norm = normalizeIndianPhone(v);
      if (!norm) {
        ctx.addIssue({ code: 'custom', message: 'Valid 10-digit Indian mobile number required.' });
        return z.NEVER;
      }
      return norm;
    }),
  internalCode: z.string().trim().max(40).optional(),
  licenceInfo: z.string().trim().max(120).optional(),
  isActive: z.boolean().default(true),
  isAvailable: z.boolean().default(true),
  notes: z.string().trim().max(500).optional(),
});

export async function listAdminDrivers(): Promise<AdminDriverItem[]> {
  await requireAdminSession();
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from('drivers')
    .select('*')
    .order('is_active', { ascending: false })
    .order('full_name', { ascending: true });

  if (error) return [];
  return (data ?? []).map((row) => ({
    id: String(row.id),
    fullName: String(row.full_name),
    phone: String(row.phone),
    internalCode: row.internal_code ? String(row.internal_code) : null,
    licenceInfo: row.licence_info ? String(row.licence_info) : null,
    isActive: Boolean(row.is_active),
    isAvailable: Boolean(row.is_available),
    notes: row.notes ? String(row.notes) : null,
    createdAt: String(row.created_at),
  }));
}

export async function upsertAdminDriver(rawInput: unknown) {
  const session = await requireAdminSession(['OWNER', 'ADMIN']);
  const parsed = driverSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError({
      code: 'VALIDATION_ERROR',
      statusCode: 422,
      safeMessage: 'Please check driver details.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    });
  }

  const supabase = await createSupabaseServerClient();
  const payload = {
    full_name: parsed.data.fullName,
    phone: parsed.data.phone,
    internal_code: parsed.data.internalCode || null,
    licence_info: parsed.data.licenceInfo || null,
    is_active: parsed.data.isActive,
    is_available: parsed.data.isAvailable,
    notes: parsed.data.notes || null,
  };

  if (parsed.data.id) {
    const { error } = await supabase.from('drivers').update(payload).eq('id', parsed.data.id);
    if (error) {
      throw new AppError({
        code: 'CONFLICT',
        statusCode: 409,
        safeMessage: error.message || 'Unable to update driver.',
      });
    }
    await logAdminAction({
      actorId: session.userId,
      action: 'DRIVER_UPDATED',
      entity: 'drivers',
      entityId: parsed.data.id,
    });
    return;
  }

  const { data, error } = await supabase.from('drivers').insert(payload).select('id').single();
  if (error || !data) {
    throw new AppError({
      code: 'CONFLICT',
      statusCode: 409,
      safeMessage: error?.message || 'Unable to create driver (check phone/code uniqueness).',
    });
  }

  await logAdminAction({
    actorId: session.userId,
    action: 'DRIVER_CREATED',
    entity: 'drivers',
    entityId: String(data.id),
  });
}
