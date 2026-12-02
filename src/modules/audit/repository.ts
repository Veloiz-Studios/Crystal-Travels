import 'server-only';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { logger } from '@/lib/logger';

export interface AuditLogEntry {
  id: string;
  actorId: string | null;
  actorName: string | null;
  action: string;
  entity: string;
  entityId: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export async function insertAuditLog(params: {
  actorId: string | null;
  action: string;
  entity: string;
  entityId: string;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  try {
    const supabase = createSupabaseAdminClient();
    const { error } = await supabase.from('audit_logs').insert({
      actor_id: params.actorId,
      action: params.action,
      entity: params.entity,
      entity_id: params.entityId,
      metadata: params.metadata ?? {},
    });
    if (error) {
      logger.warn('audit.insert_failed', { code: error.code });
    }
  } catch {
    logger.warn('audit.insert_exception');
  }
}

export async function fetchAuditLogs(limit = 50): Promise<AuditLogEntry[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('audit_logs')
    .select('id, actor_id, action, entity, entity_id, metadata, created_at, admin_profiles(full_name)')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    logger.warn('audit.fetch_failed', { code: error.code });
    return [];
  }

  return (data ?? []).map((row) => {
    const profileObj = row.admin_profiles as { full_name?: string } | { full_name?: string }[] | null;
    const actorName = Array.isArray(profileObj)
      ? profileObj[0]?.full_name
      : profileObj?.full_name;
    return {
      id: String(row.id),
      actorId: row.actor_id ? String(row.actor_id) : null,
      actorName: actorName ? String(actorName) : null,
      action: String(row.action),
      entity: String(row.entity),
      entityId: String(row.entity_id),
      metadata: (row.metadata as Record<string, unknown>) ?? {},
      createdAt: String(row.created_at),
    };
  });
}
