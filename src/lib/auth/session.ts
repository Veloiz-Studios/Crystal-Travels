import 'server-only';
import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { logger } from '@/lib/logger';
import {
  ADMIN_ROLES,
  assertActiveAdminWithRole,
  type AdminRole,
  type AdminSession,
} from './roles';

export async function getAdminSession(): Promise<AdminSession | null> {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return null;
    }

    const { data: profile, error: profileError } = await supabase
      .from('admin_profiles')
      .select('id, full_name, role, is_active')
      .eq('id', user.id)
      .single();

    if (profileError || !profile || !profile.is_active) {
      return null;
    }

    const role = String(profile.role) as AdminRole;
    if (!ADMIN_ROLES.includes(role)) {
      return null;
    }

    return {
      userId: String(profile.id),
      email: user.email ?? null,
      fullName: String(profile.full_name),
      role,
      isActive: Boolean(profile.is_active),
    };
  } catch {
    logger.warn('auth.session_check_failed');
    return null;
  }
}

export async function requireAdminSession(
  allowedRoles: readonly AdminRole[] = ADMIN_ROLES,
): Promise<AdminSession> {
  const session = await getAdminSession();
  return assertActiveAdminWithRole(session, allowedRoles);
}

export async function requireAdminPageSession(
  allowedRoles: readonly AdminRole[] = ADMIN_ROLES,
): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session || !session.isActive) {
    redirect('/admin/login');
  }
  if (!allowedRoles.includes(session.role)) {
    redirect('/admin');
  }
  return session;
}
