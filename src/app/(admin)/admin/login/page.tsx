import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';
import { getAdminSession } from '@/lib/auth/session';
import { AdminLoginForm } from '@/components/admin/AdminLoginForm';

export const metadata: Metadata = {
  title: 'Admin Sign In | Crystal Tours & Travels',
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const existing = await getAdminSession();
  if (existing) {
    redirect('/admin');
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-12">
      <div className="w-full max-w-md space-y-6 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="space-y-2 text-center">
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="text-xl font-bold text-slate-900">Crystal Tours &amp; Travels</h1>
          <p className="text-sm text-slate-600">
            Authorized staff sign-in. Public registration is disabled.
          </p>
        </div>

        <AdminLoginForm />

        <div className="border-t border-slate-100 pt-4 text-center">
          <Link href="/" className="text-xs font-medium text-slate-500 hover:text-slate-800">
            &larr; Back to Public Website
          </Link>
        </div>
      </div>
    </main>
  );
}
