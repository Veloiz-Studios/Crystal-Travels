import { requireAdminPageSession } from '@/lib/auth/session';
import { getRecentAuditLogs } from '@/modules/audit/service';

export default async function AdminAuditPage() {
  await requireAdminPageSession(['OWNER', 'ADMIN']);
  const logs = await getRecentAuditLogs(80);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Audit Logs</h1>
        <p className="text-sm text-slate-600">
          Chronological record of administrative actions (PII redacted).
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {logs.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">No audit entries yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Timestamp (IST)</th>
                  <th className="px-4 py-3">Actor</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Entity</th>
                  <th className="px-4 py-3">Metadata</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-slate-600">
                      {new Date(entry.createdAt).toLocaleString('en-IN', {
                        timeZone: 'Asia/Kolkata',
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {entry.actorName ?? 'System'}
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-slate-800">{entry.action}</td>
                    <td className="px-4 py-3 text-slate-700">
                      {entry.entity} ({entry.entityId.slice(0, 12)})
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-500">
                      {JSON.stringify(entry.metadata)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
