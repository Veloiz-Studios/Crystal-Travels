import { getPublicEnv } from '@/lib/config/env';
import { requireAdminPageSession } from '@/lib/auth/session';
import { getAdminAnalytics } from '@/modules/analytics/service';

export default async function AdminAnalyticsPage() {
  await requireAdminPageSession();
  const [analytics, env] = await Promise.all([getAdminAnalytics(), Promise.resolve(getPublicEnv())]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Business &amp; Operations Analytics</h1>
          <p className="text-sm text-slate-600">
            Calculated directly from booking and status-history rows.
          </p>
        </div>
        {env.NEXT_PUBLIC_APP_MODE === 'demo' && (
          <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
            Demo Data Only
          </span>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Eligible Booking Requests</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{analytics.eligibleBookings}</p>
          <p className="mt-1 text-[11px] text-slate-400">
            Excludes SPAM, DUPLICATE, TEST ({analytics.totalBookings} total)
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Confirmation Rate</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {analytics.confirmationRatePct !== null ? `${analytics.confirmationRatePct}%` : 'N/A'}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">Confirmed / Eligible &times; 100</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Cancellation Rate</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {analytics.cancellationRatePct !== null ? `${analytics.cancellationRatePct}%` : 'N/A'}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">Cancelled / Confirmed &times; 100</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Avg. Admin Response Time</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {analytics.avgResponseMinutes !== null ? `${analytics.avgResponseMinutes} min` : 'N/A'}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">Submitted &rarr; First CONTACTED</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold text-slate-900">Requests by Trip Type</h2>
          <ul className="mt-3 space-y-2 text-xs">
            {Object.entries(analytics.byTripType).map(([type, count]) => (
              <li key={type} className="flex justify-between">
                <span className="font-medium text-slate-700">{type}</span>
                <span className="font-bold text-slate-900">{count}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold text-slate-900">Top Pickup Locations</h2>
          <ul className="mt-3 space-y-2 text-xs">
            {analytics.topPickups.length === 0 ? (
              <li className="text-slate-400">No pickup data yet.</li>
            ) : (
              analytics.topPickups.map((item) => (
                <li key={item.label} className="flex justify-between gap-2">
                  <span className="truncate text-slate-700">{item.label}</span>
                  <span className="font-bold text-slate-900">{item.count}</span>
                </li>
              ))
            )}
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold text-slate-900">Top Destinations</h2>
          <ul className="mt-3 space-y-2 text-xs">
            {analytics.topDestinations.length === 0 ? (
              <li className="text-slate-400">No destination data yet.</li>
            ) : (
              analytics.topDestinations.map((item) => (
                <li key={item.label} className="flex justify-between gap-2">
                  <span className="truncate text-slate-700">{item.label}</span>
                  <span className="font-bold text-slate-900">{item.count}</span>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
