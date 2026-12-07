import Link from 'next/link';
import { Car, MapPin, ShieldCheck } from 'lucide-react';
import { getPublicEnv } from '@/lib/config/env';

export default function HomePage() {
  const env = getPublicEnv();

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-16">
      {env.NEXT_PUBLIC_APP_MODE === 'demo' && (
        <div className="mb-8 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <strong>Demo Mode:</strong> Placeholder business details and synthetic data are active
          until Crystal Tours &amp; Travels confirms production details.
        </div>
      )}

      <div className="space-y-6">
        <span className="inline-flex items-center gap-2 rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-sky-900">
          <Car className="h-3.5 w-3.5" />
          Phase 2 Foundation Ready
        </span>

        <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          Crystal Tours &amp; Travels
        </h1>

        <p className="max-w-2xl text-lg text-slate-600">
          Reliable cab and travel booking requests for local, outstation, airport transfer, and tour
          packages. All requests are verified and confirmed directly by our operations desk.
        </p>

        <div className="flex flex-wrap gap-4 pt-2">
          <Link
            href="/book"
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            <MapPin className="h-4 w-4" />
            Book a Ride (Phase 4)
          </Link>
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <ShieldCheck className="h-4 w-4" />
            Admin Operations (Phase 6)
          </Link>
        </div>
      </div>
    </main>
  );
}
