'use client';

import { useActionState, useState } from 'react';
import { Loader2, Plus } from 'lucide-react';
import { upsertDriverAction } from '@/modules/drivers/actions';
import type { AdminDriverItem } from '@/modules/drivers/admin-service';
import type { AdminMutationState } from '@/modules/bookings/actions';

const EMPTY_STATE: AdminMutationState = {};

export function DriversManager({
  drivers,
  canEdit,
}: {
  drivers: AdminDriverItem[];
  canEdit: boolean;
}) {
  const [editing, setEditing] = useState<AdminDriverItem | null>(null);
  const [state, action, pending] = useActionState(upsertDriverAction, EMPTY_STATE);

  return (
    <div className="space-y-6">
      {canEdit && (
        <form
          key={editing?.id ?? 'new'}
          action={action}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              {editing ? `Edit Driver: ${editing.fullName}` : 'Add New Driver'}
            </h2>
            {editing && (
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                Cancel Edit
              </button>
            )}
          </div>

          {editing && <input type="hidden" name="id" value={editing.id} />}
          {state.error && (
            <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
              {state.error}
            </p>
          )}
          {state.message && (
            <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
              {state.message}
            </p>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Full Name *</label>
              <input
                name="fullName"
                required
                defaultValue={editing?.fullName ?? ''}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Mobile *</label>
              <input
                name="phone"
                required
                defaultValue={editing?.phone ?? ''}
                placeholder="+91 98XXXXXXXX"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Internal Code</label>
              <input
                name="internalCode"
                defaultValue={editing?.internalCode ?? ''}
                placeholder="DRV-01"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Licence Info (Optional)
              </label>
              <input
                name="licenceInfo"
                defaultValue={editing?.licenceInfo ?? ''}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Internal Notes</label>
              <input
                name="notes"
                defaultValue={editing?.notes ?? ''}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div className="flex items-end gap-6 pb-2 text-xs font-semibold text-slate-700">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  name="isActive"
                  defaultChecked={editing ? editing.isActive : true}
                  className="h-4 w-4 rounded"
                />
                Active
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  name="isAvailable"
                  defaultChecked={editing ? editing.isAvailable : true}
                  className="h-4 w-4 rounded"
                />
                Available for Dispatch
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={pending}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {pending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
            {editing ? 'Update Driver' : 'Add Driver'}
          </button>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Driver</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Status</th>
                {canEdit && <th className="px-4 py-3 text-right">Edit</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {drivers.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{d.fullName}</p>
                    {d.notes && <p className="text-xs text-slate-500">{d.notes}</p>}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-700">{d.phone}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">
                    {d.internalCode ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 font-semibold ${
                        d.isActive
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {d.isActive ? (d.isAvailable ? 'Active · Available' : 'Active · Busy') : 'Inactive'}
                    </span>
                  </td>
                  {canEdit && (
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setEditing(d)}
                        className="text-xs font-semibold text-slate-900 hover:underline"
                      >
                        Edit
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
