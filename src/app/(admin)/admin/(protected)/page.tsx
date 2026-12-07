import Link from 'next/link';
import { ArrowRight, Car, ClipboardList, Inbox, UserCheck } from 'lucide-react';
import { requireAdminPageSession } from '@/lib/auth/session';
import { getAdminAnalytics } from '@/modules/analytics/service';
import { listAdminBookings } from '@/modules/bookings/admin-service';
import { StatusBadge } from '@/components/admin/StatusBadge';

export default async function AdminOverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>;
}) {
  const [, query] = await Promise.all([requireAdminPageSession(), searchParams]);
  const days = query.days ? Number(query.days) : undefined;

  const [analytics, pendingList] = await Promise.all([
    getAdminAnalytics(Number.isFinite(days) ? days : undefined),
    listAdminBookings({ status: 'PENDING', limit: 8 }),
  ]);

  const kpis = [
    { label: 'Total Bookings', value: analytics.totalBookings },
    { label: 'Pending', value: analytics.byStatus.PENDING ?? 0 },
    { label: 'Contacted', value: analytics.byStatus.CONTACTED ?? 0 },
    { label: 'Confirmed', value: analytics.byStatus.CONFIRMED ?? 0 },
    { label: 'Assigned', value: analytics.byStatus.ASSIGNED ?? 0 },
    { label: 'Completed', value: analytics.byStatus.COMPLETED ?? 0 },
    { label: 'Cancelled', value: analytics.byStatus.CANCELLED ?? 0 },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Operations Overview</h1>
          <p className="text-sm text-slate-600">
            Live metrics computed strictly from database records.
          </p>
        </div>

        <div className="flex gap-2">
          {[
            { label: 'All Time', href: '/admin', active: !days },
            { label: '30 Days', href: '/admin?days=30', active: days === 30 },
            { label: '7 Days', href: '/admin?days=7', active: days === 7 },
          ].map((f) => (
            <Link
              key={f.label}
              href={f.href}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${
                f.active
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {f.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Booking Status KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        {kpis.map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <p className="text-xs font-medium text-slate-500">{item.label}</p>
            <p className="mt-1.5 text-2xl font-bold text-slate-900">{item.value}</p>
          </div>
        ))}
      </div>

      {/* Resource & Inbox Snapshot */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          href="/admin/vehicles"
          className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-slate-300"
        >
          <div>
            <p className="text-xs font-semibold text-slate-500">Available Vehicles</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{analytics.availableVehicles}</p>
          </div>
          <Car className="h-7 w-7 text-slate-400" aria-hidden="true" />
        </Link>

        <Link
          href="/admin/drivers"
          className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-slate-300"
        >
          <div>
            <p className="text-xs font-semibold text-slate-500">Active Drivers</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{analytics.activeDrivers}</p>
          </div>
          <UserCheck className="h-7 w-7 text-slate-400" aria-hidden="true" />
        </Link>

        <Link
          href="/admin/enquiries"
          className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-slate-300"
        >
          <div>
            <p className="text-xs font-semibold text-slate-500">New Enquiries</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{analytics.newEnquiries}</p>
          </div>
          <Inbox className="h-7 w-7 text-slate-400" aria-hidden="true" />
        </Link>
      </div>

      {/* Pending Action Queue */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-amber-600" aria-hidden="true" />
            <h2 className="text-base font-bold text-slate-900">Pending Verification Queue</h2>
          </div>
          <Link
            href="/admin/bookings"
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-900 hover:underline"
          >
            All Bookings <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {pendingList.items.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">
            No pending booking requests right now.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Reference</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Trip</th>
                  <th className="px-5 py-3">Pickup (IST)</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pendingList.items.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3 font-mono text-xs font-bold text-slate-900">
                      {b.reference}
                    </td>
                    <td className="px-5 py-3">
                      <p className="font-medium text-slate-900">{b.bookedByName}</p>
                      <p className="text-xs text-slate-500">{b.customerPhone}</p>
                    </td>
                    <td className="px-5 py-3 text-xs text-slate-700">
                      {b.pickupAddress} &rarr; {b.destAddress}
                    </td>
                    <td className="px-5 py-3 text-xs text-slate-600">
                      {new Date(b.pickupAt).toLocaleString('en-IN', {
                        timeZone: 'Asia/Kolkata',
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge value={b.status} />
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        href={`/admin/bookings/${b.id}`}
                        className="text-xs font-semibold text-slate-900 hover:underline"
                      >
                        Open &rarr;
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
