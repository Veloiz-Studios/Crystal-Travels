'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { AppError } from '@/lib/errors';
import { assertRateLimit, getClientIp } from '@/integrations/rate-limit';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { logAdminAction } from '@/modules/audit/service';

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid administrator email.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

export interface LoginActionState {
  error?: string;
}

export async function adminLoginAction(
  _prevState: LoginActionState,
  formData: FormData,
): Promise<LoginActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });

  if (!parsed.success) {
    return { error: 'Enter a valid email and password.' };
  }

  try {
    const reqHeaders = await headers();
    const clientIp = getClientIp(reqHeaders);
    await assertRateLimit(`login:ip:${clientIp}`, 15, 15 * 60 * 1000);
    await assertRateLimit(`login:email:${parsed.data.email.toLowerCase()}`, 8, 15 * 60 * 1000);
  } catch (err) {
    if (err instanceof AppError) {
      return { error: err.safeMessage };
    }
    return { error: 'Too many login attempts. Please try again shortly.' };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return { error: 'Invalid administrator credentials.' };
  }

  const { data: profile } = await supabase
    .from('admin_profiles')
    .select('id, role, is_active')
    .eq('id', data.user.id)
    .single();

  if (!profile || !profile.is_active) {
    await supabase.auth.signOut();
    return { error: 'Your account is not authorized or has been deactivated.' };
  }

  await logAdminAction({
    actorId: String(profile.id),
    action: 'ADMIN_LOGIN',
    entity: 'admin_profiles',
    entityId: String(profile.id),
    metadata: { role: profile.role },
  });

  redirect('/admin');
}

export async function adminLogoutAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    await logAdminAction({
      actorId: user.id,
      action: 'ADMIN_LOGOUT',
      entity: 'admin_profiles',
      entityId: user.id,
    });
  }

  await supabase.auth.signOut();
  redirect('/admin/login');
}
