'use client';

import { useActionState } from 'react';
import { Loader2 } from 'lucide-react';
import { updateEnquiryAction } from '@/modules/enquiries/actions';
import type { AdminEnquiryItem } from '@/modules/enquiries/admin-service';
import type { AdminMutationState } from '@/modules/bookings/actions';
import { StatusBadge } from './StatusBadge';

const EMPTY_STATE: AdminMutationState = {};

function EnquiryCard({ item }: { item: AdminEnquiryItem }) {
  const [state, action, pending] = useActionState(updateEnquiryAction, EMPTY_STATE);

  return (
    <form
      action={action}
      className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <input type="hidden" name="id" value={item.id} />

      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-base font-bold text-slate-900">{item.name}</p>
          <p className="text-xs text-slate-600">
            {item.phone} {item.email ? `· ${item.email}` : ''}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge value={item.status} />
          <span className="text-[11px] text-slate-400">
            {new Date(item.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
          </span>
        </div>
      </div>

      <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700">{item.message}</p>

      {state.error && <p className="text-xs text-rose-700">{state.error}</p>}
      {state.message && <p className="text-xs text-emerald-700">{state.message}</p>}

      <div className="flex flex-wrap items-center gap-3">
        <select
          name="status"
          defaultValue={item.status}
          className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900"
        >
          <option value="NEW">NEW</option>
          <option value="CONTACTED">CONTACTED</option>
          <option value="ARCHIVED">ARCHIVED</option>
        </select>

        <input
          name="adminNotes"
          defaultValue={item.adminNotes ?? ''}
          placeholder="Internal follow-up note..."
          className="min-w-[220px] flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs text-slate-900"
        />

        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
        >
          {pending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          Update
        </button>
      </div>
    </form>
  );
}

export function EnquiriesManager({ enquiries }: { enquiries: AdminEnquiryItem[] }) {
  if (enquiries.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        No contact enquiries received yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {enquiries.map((item) => (
        <EnquiryCard key={item.id} item={item} />
      ))}
    </div>
  );
}
