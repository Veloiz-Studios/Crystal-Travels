import Link from 'next/link';
import { Search } from 'lucide-react';
import { requireAdminPageSession } from '@/lib/auth/session';
import { listAdminCustomers } from '@/modules/customers/admin-service';

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const [, query] = await Promise.all([requireAdminPageSession(), searchParams]);
  const customers = await listAdminCustomers(query.q);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Customers</h1>
          <p className="text-sm text-slate-600">
            Deduplicated customer directory linked to booking history.
          </p>
        </div>

        <form method="GET" className="flex gap-2">
          <div className="relative">
            <input
              name="q"
              type="text"
              defaultValue={query.q ?? ''}
              placeholder="Search name or phone..."
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 pl-8 text-xs text-slate-900"
            />
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            Search
          </button>
        </form>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {customers.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">No customers found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Phone</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Bookings</th>
                  <th className="px-5 py-3 text-right">History</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3 font-medium text-slate-900">{c.fullName}</td>
                    <td className="px-5 py-3 text-xs text-slate-700">{c.phone}</td>
                    <td className="px-5 py-3 text-xs text-slate-500">{c.email ?? '—'}</td>
                    <td className="px-5 py-3 text-xs font-semibold text-slate-800">
                      {c.bookingCount}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        href={`/admin/customers/${c.id}`}
                        className="text-xs font-semibold text-slate-900 hover:underline"
                      >
                        View Trips &rarr;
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
