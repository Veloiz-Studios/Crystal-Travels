import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { requireAdminPageSession } from '@/lib/auth/session';
import { getAdminCustomerDetail } from '@/modules/customers/admin-service';
import { StatusBadge } from '@/components/admin/StatusBadge';

export default async function AdminCustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [, routeParams] = await Promise.all([requireAdminPageSession(), params]);
  const customer = await getAdminCustomerDetail(routeParams.id);

  if (!customer) {
    notFound();
  }

  const bookings = Array.isArray(customer.bookings) ? customer.bookings : [];

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/customers"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Customers
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">{String(customer.full_name)}</h1>
        <p className="text-sm text-slate-600">
          {String(customer.phone)} {customer.email ? `· ${String(customer.email)}` : ''}
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-bold text-slate-900">
            Booking History ({bookings.length})
          </h2>
        </div>

        {bookings.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">No bookings recorded for this customer.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Reference</th>
                  <th className="px-4 py-3">Route</th>
                  <th className="px-4 py-3">Pickup</th>
                  <th className="px-4 py-3">Fare</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Open</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((b) => (
                  <tr key={String(b.id)} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-slate-900">
                      {String(b.reference)}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      {String(b.pickup_address)} &rarr; {String(b.dest_address)}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {new Date(String(b.pickup_at)).toLocaleString('en-IN', {
                        timeZone: 'Asia/Kolkata',
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-slate-900">
                      {typeof b.quoted_fare_inr === 'number'
                        ? `INR ${b.quoted_fare_inr.toLocaleString('en-IN')}`
                        : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={String(b.status)} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/bookings/${String(b.id)}`}
                        className="text-xs font-semibold text-slate-900 hover:underline"
                      >
                        Manage &rarr;
                      </Link>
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
