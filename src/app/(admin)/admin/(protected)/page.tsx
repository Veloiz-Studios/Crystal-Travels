import Link from 'next/link';
import { ClipboardList, ShieldCheck } from 'lucide-react';
import { requireAdminPageSession } from '@/lib/auth/session';

export default async function AdminHomePage() {
  const session = await requireAdminPageSession();

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-700">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Phase 5 Authenticated Session Active
            </span>
            <h1 className="text-2xl font-bold text-slate-900">
              Welcome, {session.fullName}
            </h1>
            <p className="text-sm text-slate-600">
              Role: <strong>{session.role}</strong> — Full operational modules are being wired in
              Phase 6.
            </p>
          </div>
          <Link
            href="/admin/bookings"
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            <ClipboardList className="h-4 w-4" aria-hidden="true" />
            Manage Bookings
          </Link>
        </div>
      </div>
    </div>
  );
}
