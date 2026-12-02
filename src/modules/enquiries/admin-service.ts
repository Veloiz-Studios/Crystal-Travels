import 'server-only';
import { z } from 'zod';
import { requireAdminSession } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { AppError } from '@/lib/errors';
import { logAdminAction } from '@/modules/audit/service';

export interface AdminEnquiryItem {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  message: string;
  status: 'NEW' | 'CONTACTED' | 'ARCHIVED';
  adminNotes: string | null;
  createdAt: string;
}

const updateEnquirySchema = z.object({
  id: z.string().uuid(),
  status: z.enum(['NEW', 'CONTACTED', 'ARCHIVED']),
  adminNotes: z.string().trim().max(1000).optional(),
});

export async function listAdminEnquiries(): Promise<AdminEnquiryItem[]> {
  await requireAdminSession();
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from('enquiries')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) return [];
  return (data ?? []).map((row) => ({
    id: String(row.id),
    name: String(row.name),
    phone: String(row.phone),
    email: row.email ? String(row.email) : null,
    message: String(row.message),
    status: String(row.status) as AdminEnquiryItem['status'],
    adminNotes: row.admin_notes ? String(row.admin_notes) : null,
    createdAt: String(row.created_at),
  }));
}

export async function updateAdminEnquiry(rawInput: unknown) {
  const session = await requireAdminSession();
  const parsed = updateEnquirySchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError({
      code: 'VALIDATION_ERROR',
      statusCode: 422,
      safeMessage: 'Invalid enquiry update.',
    });
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from('enquiries')
    .update({
      status: parsed.data.status,
      admin_notes: parsed.data.adminNotes ?? null,
    })
    .eq('id', parsed.data.id);

  if (error) {
    throw new AppError({
      code: 'INTERNAL_ERROR',
      statusCode: 500,
      safeMessage: 'Failed to update enquiry.',
    });
  }

  await logAdminAction({
    actorId: session.userId,
    action: 'ENQUIRY_UPDATED',
    entity: 'enquiries',
    entityId: parsed.data.id,
    metadata: { status: parsed.data.status },
  });
}
