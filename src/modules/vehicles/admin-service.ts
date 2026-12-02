import 'server-only';
import { z } from 'zod';
import { requireAdminSession } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { resolvePublicStorageUrl } from '@/lib/supabase/public';
import { uploadPublicMediaFile } from '@/integrations/storage';
import { AppError } from '@/lib/errors';
import { logAdminAction } from '@/modules/audit/service';

export interface AdminVehicleItem {
  id: string;
  name: string;
  category: string;
  seats: number;
  luggageCapacity: string | null;
  hasAc: boolean | null;
  registrationNo: string | null;
  photoPath: string | null;
  photoUrl: string | null;
  status: 'AVAILABLE' | 'MAINTENANCE' | 'INACTIVE';
  isPublic: boolean;
  description: string | null;
  sortOrder: number;
}

const vehicleSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(40),
  seats: z.coerce.number().int().min(1).max(60),
  luggageCapacity: z.string().trim().max(80).optional(),
  hasAc: z.enum(['true', 'false', 'unknown']).default('unknown'),
  registrationNo: z.string().trim().max(30).optional(),
  status: z.enum(['AVAILABLE', 'MAINTENANCE', 'INACTIVE']).default('AVAILABLE'),
  isPublic: z.boolean().default(false),
  description: z.string().trim().max(500).optional(),
  sortOrder: z.coerce.number().int().default(0),
});

export async function listAdminVehicles(): Promise<AdminVehicleItem[]> {
  await requireAdminSession();
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from('vehicles')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true });

  if (error) return [];
  return (data ?? []).map((row) => {
    const path = row.photo_path ? String(row.photo_path) : null;
    return {
      id: String(row.id),
      name: String(row.name),
      category: String(row.category),
      seats: Number(row.seats),
      luggageCapacity: row.luggage_capacity ? String(row.luggage_capacity) : null,
      hasAc: typeof row.has_ac === 'boolean' ? row.has_ac : null,
      registrationNo: row.registration_no ? String(row.registration_no) : null,
      photoPath: path,
      photoUrl: resolvePublicStorageUrl(path),
      status: String(row.status) as AdminVehicleItem['status'],
      isPublic: Boolean(row.is_public),
      description: row.description ? String(row.description) : null,
      sortOrder: Number(row.sort_order ?? 0),
    };
  });
}

export async function upsertAdminVehicle(rawInput: unknown, photoFile?: File | null) {
  const session = await requireAdminSession(['OWNER', 'ADMIN']);
  const parsed = vehicleSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError({
      code: 'VALIDATION_ERROR',
      statusCode: 422,
      safeMessage: 'Please review vehicle fields.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    });
  }

  let uploadedPath: string | undefined;
  if (photoFile && photoFile.size > 0) {
    uploadedPath = await uploadPublicMediaFile({ folder: 'vehicles', file: photoFile });
  }

  const supabase = await createSupabaseServerClient();
  const payload: Record<string, unknown> = {
    name: parsed.data.name,
    category: parsed.data.category.toUpperCase(),
    seats: parsed.data.seats,
    luggage_capacity: parsed.data.luggageCapacity || null,
    has_ac: parsed.data.hasAc === 'unknown' ? null : parsed.data.hasAc === 'true',
    registration_no: parsed.data.registrationNo || null,
    status: parsed.data.status,
    is_public: parsed.data.isPublic,
    description: parsed.data.description || null,
    sort_order: parsed.data.sortOrder,
  };
  if (uploadedPath) {
    payload.photo_path = uploadedPath;
  }

  if (parsed.data.id) {
    const { error } = await supabase.from('vehicles').update(payload).eq('id', parsed.data.id);
    if (error) {
      throw new AppError({
        code: 'CONFLICT',
        statusCode: 409,
        safeMessage: error.message || 'Unable to update vehicle.',
      });
    }
    await logAdminAction({
      actorId: session.userId,
      action: 'VEHICLE_UPDATED',
      entity: 'vehicles',
      entityId: parsed.data.id,
    });
    return;
  }

  const { data, error } = await supabase.from('vehicles').insert(payload).select('id').single();
  if (error || !data) {
    throw new AppError({
      code: 'CONFLICT',
      statusCode: 409,
      safeMessage: error?.message || 'Unable to add vehicle.',
    });
  }

  await logAdminAction({
    actorId: session.userId,
    action: 'VEHICLE_CREATED',
    entity: 'vehicles',
    entityId: String(data.id),
  });
}
