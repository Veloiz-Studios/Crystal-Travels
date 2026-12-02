import 'server-only';
import { z } from 'zod';
import { requireAdminSession } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { ADMIN_ROLES, type AdminRole } from '@/lib/auth/roles';
import { AppError } from '@/lib/errors';
import { logAdminAction } from '@/modules/audit/service';
import { brandTokensSchema, homepageHeroSchema, publicProfileSchema } from './types';

const createAdminUserSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(8, 'Temporary password must be at least 8 characters.'),
  fullName: z.string().trim().min(2).max(120),
  role: z.enum(ADMIN_ROLES),
});

export interface AdminUserItem {
  id: string;
  fullName: string;
  role: AdminRole;
  isActive: boolean;
  createdAt: string;
}

export async function listAdminUsersOwnerOnly(): Promise<AdminUserItem[]> {
  await requireAdminSession(['OWNER']);
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from('admin_profiles')
    .select('id, full_name, role, is_active, created_at')
    .order('created_at', { ascending: true });

  if (error) return [];
  return (data ?? []).map((u) => ({
    id: String(u.id),
    fullName: String(u.full_name),
    role: String(u.role) as AdminRole,
    isActive: Boolean(u.is_active),
    createdAt: String(u.created_at),
  }));
}

export async function updateBusinessSettingOwnerOnly(key: string, value: unknown) {
  const session = await requireAdminSession(['OWNER']);

  let validated: unknown = value;
  if (key === 'public_profile') {
    validated = publicProfileSchema.parse(value);
  } else if (key === 'brand_tokens') {
    validated = brandTokensSchema.parse(value);
  } else if (key === 'homepage_hero') {
    validated = homepageHeroSchema.parse(value);
  } else {
    throw new AppError({
      code: 'VALIDATION_ERROR',
      statusCode: 422,
      safeMessage: 'Unsupported setting key.',
    });
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from('business_settings').upsert(
    {
      key,
      value: validated,
      updated_by: session.userId,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'key' },
  );

  if (error) {
    throw new AppError({
      code: 'INTERNAL_ERROR',
      statusCode: 500,
      safeMessage: 'Failed to save business setting.',
    });
  }

  await logAdminAction({
    actorId: session.userId,
    action: 'BUSINESS_SETTING_UPDATED',
    entity: 'business_settings',
    entityId: key,
  });
}

export async function createAdminUserOwnerOnly(rawInput: unknown) {
  const session = await requireAdminSession(['OWNER']);
  const parsed = createAdminUserSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError({
      code: 'VALIDATION_ERROR',
      statusCode: 422,
      safeMessage: 'Please review email, password (min 8 chars), name, and role.',
    });
  }

  const adminClient = createSupabaseAdminClient();
  const { data: created, error: authErr } = await adminClient.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
  });

  if (authErr || !created.user) {
    throw new AppError({
      code: 'CONFLICT',
      statusCode: 409,
      safeMessage: authErr?.message || 'Unable to create auth user.',
    });
  }

  const { error: profileErr } = await adminClient.from('admin_profiles').insert({
    id: created.user.id,
    full_name: parsed.data.fullName,
    role: parsed.data.role,
    is_active: true,
  });

  if (profileErr) {
    throw new AppError({
      code: 'INTERNAL_ERROR',
      statusCode: 500,
      safeMessage: 'Auth user created but profile assignment failed.',
    });
  }

  await logAdminAction({
    actorId: session.userId,
    action: 'ADMIN_USER_CREATED',
    entity: 'admin_profiles',
    entityId: created.user.id,
    metadata: { role: parsed.data.role },
  });
}

export async function toggleAdminUserActiveOwnerOnly(targetId: string, nextActive: boolean) {
  const session = await requireAdminSession(['OWNER']);
  if (targetId === session.userId && !nextActive) {
    throw new AppError({
      code: 'CONFLICT',
      statusCode: 409,
      safeMessage: 'You cannot deactivate your own active OWNER account.',
    });
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from('admin_profiles')
    .update({ is_active: nextActive })
    .eq('id', targetId);

  if (error) {
    throw new AppError({
      code: 'INTERNAL_ERROR',
      statusCode: 500,
      safeMessage: 'Failed to update admin status.',
    });
  }

  await logAdminAction({
    actorId: session.userId,
    action: nextActive ? 'ADMIN_USER_ACTIVATED' : 'ADMIN_USER_DEACTIVATED',
    entity: 'admin_profiles',
    entityId: targetId,
  });
}
