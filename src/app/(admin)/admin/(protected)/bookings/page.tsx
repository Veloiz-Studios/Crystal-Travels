import Link from 'next/link';
import { Search } from 'lucide-react';
import { requireAdminPageSession } from '@/lib/auth/session';
import { listAdminBookings } from '@/modules/bookings/admin-service';
import { BOOKING_STATUSES } from '@/modules/bookings/state-machine';
import { StatusBadge } from '@/components/admin/StatusBadge';

export default async function AdminBookingsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    status?: string;
    tripType?: string;
    fromDate?: string;
    toDate?: string;
    cursor?: string;
  }>;
}) {
  const [, params] = await Promise.all([requireAdminPageSession(), searchParams]);

  const { items, nextCursor } = await listAdminBookings({
    query: params.q,
    status: params.status,
    tripType: params.tripType,
    fromDate: params.fromDate,
    toDate: params.toDate,
    cursorCreatedAt: params.cursor,
    limit: 20,
  });

  const nextUrlParams = new URLSearchParams();
  if (params.q) nextUrlParams.set('q', params.q);
  if (params.status) nextUrlParams.set('status', params.status);
  if (params.tripType) nextUrlParams.set('tripType', params.tripType);
  if (params.fromDate) nextUrlParams.set('fromDate', params.fromDate);
  if (params.toDate) nextUrlParams.set('toDate', params.toDate);
  if (nextCursor) nextUrlParams.set('cursor', nextCursor);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Booking Requests</h1>
        <p className="text-sm text-slate-600">
          Search by reference, customer name, or mobile number.
        </p>
      </div>

      {/* Filters */}
      <form
        method="GET"
        className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-6"
      >
        <div className="lg:col-span-2">
          <label htmlFor="bkg-q" className="block text-[11px] font-semibold text-slate-600">
            Search
          </label>
          <div className="relative mt-1">
            <input
              id="bkg-q"
              name="q"
              type="text"
              defaultValue={params.q ?? ''}
              placeholder="CTT-XXXXXX, name, or phone..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 pl-8 text-xs text-slate-900"
            />
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
          </div>
        </div>

        <div>
          <label htmlFor="bkg-status" className="block text-[11px] font-semibold text-slate-600">
            Status
          </label>
          <select
            id="bkg-status"
            name="status"
            defaultValue={params.status ?? 'ALL'}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
          >
            <option value="ALL">All Statuses</option>
            {BOOKING_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="bkg-trip" className="block text-[11px] font-semibold text-slate-600">
            Trip Type
          </label>
          <select
            id="bkg-trip"
            name="tripType"
            defaultValue={params.tripType ?? 'ALL'}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
          >
            <option value="ALL">All Types</option>
            <option value="LOCAL">LOCAL</option>
            <option value="ONE_WAY">ONE_WAY</option>
            <option value="ROUND_TRIP">ROUND_TRIP</option>
            <option value="AIRPORT">AIRPORT</option>
            <option value="OUTSTATION">OUTSTATION</option>
          </select>
        </div>

        <div>
          <label htmlFor="bkg-from" className="block text-[11px] font-semibold text-slate-600">
            Pickup From
          </label>
          <input
            id="bkg-from"
            name="fromDate"
            type="date"
            defaultValue={params.fromDate ?? ''}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900"
          />
        </div>

        <div className="flex items-end gap-2">
          <button
            type="submit"
            className="w-full rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            Apply
          </button>
          <Link
            href="/admin/bookings"
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Reset
          </Link>
        </div>
      </form>

      {/* Results Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {items.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">
            No bookings match your current filters.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Reference</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Route</th>
                  <th className="px-4 py-3">Pickup (IST)</th>
                  <th className="px-4 py-3">Quote / Payment</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-slate-900">
                      {b.reference}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{b.bookedByName}</p>
                      <p className="text-xs text-slate-500">{b.customerPhone}</p>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-slate-700">{b.tripType}</td>
                    <td className="max-w-xs truncate px-4 py-3 text-xs text-slate-700">
                      {b.pickupAddress} &rarr; {b.destAddress}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {new Date(b.pickupAt).toLocaleString('en-IN', {
                        timeZone: 'Asia/Kolkata',
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-semibold text-slate-900">
                        {b.quotedFareInr !== null
                          ? `INR ${b.quotedFareInr.toLocaleString('en-IN')}`
                          : 'Unquoted'}
                      </p>
                      <StatusBadge value={b.paymentStatus} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={b.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/bookings/${b.id}`}
                        className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {nextCursor && (
          <div className="flex justify-end border-t border-slate-100 px-6 py-4">
            <Link
              href={`/admin/bookings?${nextUrlParams.toString()}`}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              Next Page &rarr;
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
