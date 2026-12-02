'use client';

import { useActionState, useState } from 'react';
import { Loader2, Plus } from 'lucide-react';
import { upsertVehicleAction } from '@/modules/vehicles/actions';
import type { AdminVehicleItem } from '@/modules/vehicles/admin-service';
import type { AdminMutationState } from '@/modules/bookings/actions';
import { StatusBadge } from './StatusBadge';

const EMPTY_STATE: AdminMutationState = {};

export function VehiclesManager({
  vehicles,
  canEdit,
}: {
  vehicles: AdminVehicleItem[];
  canEdit: boolean;
}) {
  const [editing, setEditing] = useState<AdminVehicleItem | null>(null);
  const [state, action, pending] = useActionState(upsertVehicleAction, EMPTY_STATE);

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
              {editing ? `Edit Vehicle: ${editing.name}` : 'Add New Vehicle'}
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
              <label className="block text-xs font-semibold text-slate-700">Vehicle Name *</label>
              <input
                name="name"
                required
                defaultValue={editing?.name ?? ''}
                placeholder="e.g. Sedan (Dzire / Etios)"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Category *</label>
              <input
                name="category"
                required
                defaultValue={editing?.category ?? 'SEDAN'}
                placeholder="SEDAN, SUV, TEMPO_TRAVELLER"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Seats *</label>
              <input
                name="seats"
                type="number"
                min={1}
                max={60}
                required
                defaultValue={editing?.seats ?? 4}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Registration No. (Private)
              </label>
              <input
                name="registrationNo"
                defaultValue={editing?.registrationNo ?? ''}
                placeholder="MH12-XX-0000"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Luggage Capacity</label>
              <input
                name="luggageCapacity"
                defaultValue={editing?.luggageCapacity ?? ''}
                placeholder="2 large bags"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">AC Option</label>
              <select
                name="hasAc"
                defaultValue={
                  editing?.hasAc === true ? 'true' : editing?.hasAc === false ? 'false' : 'unknown'
                }
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="true">AC</option>
                <option value="false">Non-AC</option>
                <option value="unknown">To be confirmed</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Status</label>
              <select
                name="status"
                defaultValue={editing?.status ?? 'AVAILABLE'}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="AVAILABLE">AVAILABLE</option>
                <option value="MAINTENANCE">MAINTENANCE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Photo (JPEG/PNG/WebP, max 5MB)
              </label>
              <input
                name="photo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="mt-1 block w-full text-xs text-slate-600"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Description</label>
              <input
                name="description"
                defaultValue={editing?.description ?? ''}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div className="flex items-end gap-6 pb-2 text-xs font-semibold text-slate-700">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  name="isPublic"
                  defaultChecked={editing ? editing.isPublic : true}
                  className="h-4 w-4 rounded"
                />
                Show on Public Fleet Page (never exposes registration no.)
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
            {editing ? 'Update Vehicle' : 'Add Vehicle'}
          </button>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Vehicle</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Seats</th>
                <th className="px-4 py-3">Reg. No. (Private)</th>
                <th className="px-4 py-3">Public</th>
                <th className="px-4 py-3">Status</th>
                {canEdit && <th className="px-4 py-3 text-right">Edit</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {vehicles.map((v) => (
                <tr key={v.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{v.name}</p>
                    {v.description && <p className="text-xs text-slate-500">{v.description}</p>}
                  </td>
                  <td className="px-4 py-3 text-xs font-medium text-slate-700">{v.category}</td>
                  <td className="px-4 py-3 text-xs text-slate-700">{v.seats}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">
                    {v.registrationNo ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-xs">{v.isPublic ? 'Published' : 'Hidden'}</td>
                  <td className="px-4 py-3">
                    <StatusBadge value={v.status} />
                  </td>
                  {canEdit && (
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setEditing(v)}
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
