import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';

export default function AdminPlaceholderPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-6 py-16">
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-slate-800">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          Phase 5 &amp; 6 — Admin Operations
        </span>
        <h1 className="text-2xl font-bold text-slate-900">
          Admin Authentication &amp; Operations Dashboard
        </h1>
        <p className="text-sm leading-relaxed text-slate-600">
          Protected `/admin` routes, Supabase Auth sessions, RBAC (`OWNER`, `ADMIN`, `OPERATIONS`),
          booking lifecycle management, driver/vehicle conflict scheduling, CMS editing, and audit
          logs will be implemented in Phases 5 and 6.
        </p>
        <Link
          href="/"
          className="inline-flex w-fit items-center rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Return to Public Website
        </Link>
      </div>
    </main>
  );
}
