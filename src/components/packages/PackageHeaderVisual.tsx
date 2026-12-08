import type { PublicPackageItem } from '@/modules/packages/types';

export function PackageHeaderVisual({
  pkg,
  index,
}: {
  pkg: PublicPackageItem;
  index: number;
}) {
  if (pkg.imageUrl) {
    return (
      <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-[#E5DFD0] bg-[#F2EDE2]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={pkg.imageUrl}
          alt={pkg.name}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />
        {pkg.destinationName && (
          <span className="absolute left-3 top-3 max-w-[calc(100%-1.5rem)] truncate rounded-sm border border-[#E5DFD0] bg-[#FAF8F3]/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#111827]">
            {pkg.destinationName}
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      className="relative overflow-hidden border-b border-[#E5DFD0] px-6 py-5 text-[#FAF8F3]"
      style={{ backgroundColor: 'var(--brand-primary)' }}
    >
      {/* Geometric Deccan contour arc */}
      <svg
        viewBox="0 0 320 90"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M0 78 Q 95 36, 185 62 T 320 26"
          stroke="#F4B860"
          strokeWidth="1.2"
        />
        <path
          d="M0 88 Q 115 48, 210 72 T 320 42"
          stroke="#FAF8F3"
          strokeWidth="0.9"
        />
      </svg>

      <div className="relative flex items-center justify-between gap-3">
        <span className="tabular-nums text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F4B860]">
          ITINERARY {String(index + 1).padStart(2, '0')}
        </span>
        <span className="h-px w-8 bg-[#F4B860]/60" aria-hidden="true" />
      </div>

      <p className="relative mt-2 truncate text-xs font-medium tracking-wide text-slate-200">
        {pkg.destinationName ?? 'Pune Outstation Circuit'}
      </p>
    </div>
  );
}
