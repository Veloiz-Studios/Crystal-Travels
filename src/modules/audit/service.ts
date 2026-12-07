import 'server-only';
import { requireAdminSession } from '@/lib/auth/session';
import { fetchAuditLogs, insertAuditLog, type AuditLogEntry } from './repository';

export async function logAdminAction(params: {
  actorId: string | null;
  action: string;
  entity: string;
  entityId: string;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  await insertAuditLog(params);
}

export async function getRecentAuditLogs(limit = 50): Promise<AuditLogEntry[]> {
  await requireAdminSession(['OWNER', 'ADMIN']);
  return fetchAuditLogs(limit);
}
