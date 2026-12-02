const STATUS_STYLES: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-900 border-amber-200',
  CONTACTED: 'bg-sky-100 text-sky-900 border-sky-200',
  CONFIRMED: 'bg-indigo-100 text-indigo-900 border-indigo-200',
  ASSIGNED: 'bg-violet-100 text-violet-900 border-violet-200',
  COMPLETED: 'bg-emerald-100 text-emerald-900 border-emerald-200',
  REJECTED: 'bg-rose-100 text-rose-900 border-rose-200',
  CANCELLED: 'bg-slate-200 text-slate-800 border-slate-300',
  UNPAID: 'bg-rose-50 text-rose-800 border-rose-200',
  PARTIALLY_PAID: 'bg-amber-50 text-amber-800 border-amber-200',
  PAID: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  NEW: 'bg-amber-100 text-amber-900 border-amber-200',
  ARCHIVED: 'bg-slate-100 text-slate-700 border-slate-200',
};

export function StatusBadge({ value }: { value: string }) {
  const cls = STATUS_STYLES[value] ?? 'bg-slate-100 text-slate-800 border-slate-200';
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${cls}`}
    >
      {value.replace(/_/g, ' ')}
    </span>
  );
}
