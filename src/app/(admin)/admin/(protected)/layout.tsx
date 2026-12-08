import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Admin Operations',
  robots: { index: false, follow: false },
};
import {
  BarChart3,
  BookOpenCheck,
  Car,
  ClipboardList,
  FileText,
  Inbox,
  LayoutDashboard,
  LogOut,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { requireAdminPageSession } from '@/lib/auth/session';
import { adminLogoutAction } from '@/modules/auth/actions';

export default async function AdminProtectedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await requireAdminPageSession();
  const isAdminOrOwner = session.role === 'ADMIN' || session.role === 'OWNER';
  const isOwner = session.role === 'OWNER';

  const navItems = [
    { href: '/admin', label: 'Overview', icon: LayoutDashboard, visible: true },
    { href: '/admin/bookings', label: 'Bookings', icon: ClipboardList, visible: true },
    { href: '/admin/customers', label: 'Customers', icon: Users, visible: true },
    { href: '/admin/drivers', label: 'Drivers', icon: UserCheck, visible: true },
    { href: '/admin/vehicles', label: 'Vehicles', icon: Car, visible: true },
    { href: '/admin/enquiries', label: 'Enquiries', icon: Inbox, visible: true },
    { href: '/admin/content', label: 'Website CMS', icon: FileText, visible: isAdminOrOwner },
    { href: '/admin/analytics', label: 'Analytics', icon: BarChart3, visible: true },
    { href: '/admin/audit', label: 'Audit Logs', icon: BookOpenCheck, visible: isAdminOrOwner },
    { href: '/admin/settings', label: 'Settings & Users', icon: Settings, visible: isOwner },
  ].filter((item) => item.visible);

  return (
    <div className="flex min-h-screen flex-col bg-slate-100 lg:flex-row">
      <aside className="w-full shrink-0 border-b border-slate-200 bg-slate-950 text-slate-200 lg:w-64 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-amber-400" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-white">Crystal Ops</p>
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                {session.role}
              </p>
            </div>
          </div>
          <Link href="/" className="text-xs text-slate-400 hover:text-white lg:hidden">
            Public Site
          </Link>
        </div>

        <nav
          aria-label="Admin Navigation"
          className="flex gap-1 overflow-x-auto px-3 py-3 lg:flex-col"
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white lg:text-sm"
            >
              <item.icon className="h-4 w-4 text-slate-400" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="hidden border-t border-slate-800 p-4 lg:mt-auto lg:block">
          <p className="truncate text-xs font-semibold text-white">{session.fullName}</p>
          <p className="truncate text-[11px] text-slate-400">{session.email}</p>
          <form action={adminLogoutAction} className="mt-3">
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-800"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign Out
            </button>
          </form>
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-3.5">
          <span className="text-xs font-medium text-slate-500">
            Signed in as <strong className="text-slate-900">{session.fullName}</strong> (
            {session.role})
          </span>
          <div className="flex items-center gap-3">
            <Link href="/" className="text-xs font-semibold text-slate-600 hover:text-slate-900">
              View Public Site
            </Link>
            <form action={adminLogoutAction} className="lg:hidden">
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sign Out
              </button>
            </form>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
