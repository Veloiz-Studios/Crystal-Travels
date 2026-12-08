'use client';

import { useActionState } from 'react';
import { Loader2 } from 'lucide-react';
import {
  createAdminUserAction,
  toggleAdminUserActiveAction,
  updatePublicProfileAction,
} from '@/modules/settings/actions';
import type { PublicSiteSettings } from '@/modules/settings/types';
import type { AdminUserItem } from '@/modules/settings/admin-service';
import type { AdminMutationState } from '@/modules/bookings/actions';

const EMPTY_STATE: AdminMutationState = {};

export function SettingsManager({
  settings,
  users,
}: {
  settings: PublicSiteSettings;
  users: AdminUserItem[];
}) {
  const [profState, profAction, profPending] = useActionState(
    updatePublicProfileAction,
    EMPTY_STATE,
  );
  const [userState, userAction, userPending] = useActionState(createAdminUserAction, EMPTY_STATE);

  return (
    <div className="space-y-8">
      {/* Business Settings */}
      <form
        action={profAction}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h2 className="text-base font-bold text-slate-900">Business Profile &amp; Branding</h2>
        {profState.error && (
          <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
            {profState.error}
          </p>
        )}
        {profState.message && (
          <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
            {profState.message}
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700">Business Name *</label>
            <input
              name="businessName"
              required
              defaultValue={settings.publicProfile.businessName}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Tagline</label>
            <input
              name="tagline"
              required
              defaultValue={settings.publicProfile.tagline}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">Office Address *</label>
            <input
              name="address"
              required
              defaultValue={settings.publicProfile.address}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Office Latitude</label>
            <input
              name="officeLat"
              type="number"
              step="any"
              required
              defaultValue={settings.publicProfile.officeLat}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Office Longitude</label>
            <input
              name="officeLng"
              type="number"
              step="any"
              required
              defaultValue={settings.publicProfile.officeLng}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Phone</label>
            <input
              name="phone"
              required
              defaultValue={settings.publicProfile.phone}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">WhatsApp</label>
            <input
              name="whatsapp"
              required
              defaultValue={settings.publicProfile.whatsapp}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Email</label>
            <input
              name="email"
              defaultValue={settings.publicProfile.email ?? ''}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Operating Hours</label>
            <input
              name="hours"
              required
              defaultValue={settings.publicProfile.hours}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">
              Google Review / Maps Place URL
            </label>
            <input
              name="googleReviewUrl"
              type="url"
              placeholder="https://www.google.com/maps/place/..."
              defaultValue={settings.publicProfile.googleReviewUrl ?? ''}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Primary Brand Color (Hex)
            </label>
            <input
              name="primaryColor"
              required
              defaultValue={settings.brandTokens.primaryColor}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Accent Brand Color (Hex)
            </label>
            <input
              name="accentColor"
              required
              defaultValue={settings.brandTokens.accentColor}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm"
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
          <input
            type="checkbox"
            name="isPlaceholder"
            defaultChecked={settings.publicProfile.isPlaceholder}
          />
          Display Placeholder / Verification Notice Banner
        </label>

        <div>
          <button
            type="submit"
            disabled={profPending}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {profPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Save Settings
          </button>
        </div>
      </form>

      {/* Admin Users */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">Administrator Accounts</h2>
        {userState.error && (
          <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
            {userState.error}
          </p>
        )}
        {userState.message && (
          <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
            {userState.message}
          </p>
        )}

        <form action={userAction} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            name="fullName"
            required
            placeholder="Staff Full Name"
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            name="email"
            type="email"
            required
            placeholder="staff@example.com"
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            name="password"
            type="password"
            minLength={8}
            required
            placeholder="Temp password (8+ chars)"
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <div className="flex items-center gap-2">
            <select
              name="role"
              defaultValue="OPERATIONS"
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
            >
              <option value="OPERATIONS">OPERATIONS</option>
              <option value="ADMIN">ADMIN</option>
              <option value="OWNER">OWNER</option>
            </select>
            <button
              type="submit"
              disabled={userPending}
              className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white"
            >
              Create
            </button>
          </div>
        </form>

        <div className="divide-y divide-slate-100 text-xs">
          {users.map((u) => (
            <div key={u.id} className="flex items-center justify-between py-2.5">
              <div>
                <span className="font-semibold text-slate-900">{u.fullName}</span>{' '}
                <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-700">
                  {u.role}
                </span>
              </div>
              <form action={toggleAdminUserActiveAction}>
                <input type="hidden" name="id" value={u.id} />
                <input type="hidden" name="nextActive" value={String(!u.isActive)} />
                <button
                  type="submit"
                  className={`rounded-lg px-2.5 py-1 font-semibold ${
                    u.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {u.isActive ? 'Active' : 'Deactivated'}
                </button>
              </form>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
