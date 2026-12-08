import type { PublicVehicleItem } from '@/modules/vehicles/types';

function CategorySpecSilhouette({ category }: { category: string }) {
  switch (category) {
    case 'HATCHBACK':
      return (
        <svg
          viewBox="0 0 280 96"
          className="h-20 w-56 text-[#0B1F33]"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M36 70 H244 M46 70 L50 50 L84 30 H164 L204 46 L232 52 L234 70"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M88 35 H124 V49 H64 Z M132 35 H160 L190 49 H132 Z"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <circle cx="84" cy="70" r="12" fill="#FAF8F3" stroke="currentColor" strokeWidth="1.75" />
          <circle cx="84" cy="70" r="4.5" stroke="#C87A19" strokeWidth="1.5" />
          <circle cx="198" cy="70" r="12" fill="#FAF8F3" stroke="currentColor" strokeWidth="1.75" />
          <circle cx="198" cy="70" r="4.5" stroke="#C87A19" strokeWidth="1.5" />
        </svg>
      );

    case 'SEDAN':
      return (
        <svg
          viewBox="0 0 280 96"
          className="h-20 w-56 text-[#0B1F33]"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M28 70 H252 M42 70 L46 48 L72 44 L98 28 H172 L206 46 L238 51 L240 70"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M102 33 H134 V47 H78 Z M142 33 H168 L194 47 H142 Z"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <circle cx="82" cy="70" r="12" fill="#FAF8F3" stroke="currentColor" strokeWidth="1.75" />
          <circle cx="82" cy="70" r="4.5" stroke="#C87A19" strokeWidth="1.5" />
          <circle cx="200" cy="70" r="12" fill="#FAF8F3" stroke="currentColor" strokeWidth="1.75" />
          <circle cx="200" cy="70" r="4.5" stroke="#C87A19" strokeWidth="1.5" />
        </svg>
      );

    case 'TEMPO_TRAVELLER':
      return (
        <svg
          viewBox="0 0 280 96"
          className="h-20 w-56 text-[#0B1F33]"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M24 70 H256 M40 70 V32 C40 25 45 20 52 20 H214 C224 20 232 26 238 36 L248 50 V70"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M60 30 H92 V46 H60 Z M102 30 H134 V46 H102 Z M144 30 H176 V46 H144 Z M186 30 H216 L228 46 H186 Z"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <circle cx="78" cy="70" r="12.5" fill="#FAF8F3" stroke="currentColor" strokeWidth="1.75" />
          <circle cx="78" cy="70" r="4.5" stroke="#C87A19" strokeWidth="1.5" />
          <circle cx="204" cy="70" r="12.5" fill="#FAF8F3" stroke="currentColor" strokeWidth="1.75" />
          <circle cx="204" cy="70" r="4.5" stroke="#C87A19" strokeWidth="1.5" />
        </svg>
      );

    default:
      return (
        <svg
          viewBox="0 0 280 96"
          className="h-20 w-56 text-[#0B1F33]"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M28 70 H252 M42 70 L46 42 L68 25 H174 L212 42 L242 50 L244 70"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M74 31 H114 V45 H56 Z M122 31 H154 V45 H122 Z M162 31 H172 L198 45 H162 Z"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <circle cx="82" cy="70" r="12.5" fill="#FAF8F3" stroke="currentColor" strokeWidth="1.75" />
          <circle cx="82" cy="70" r="4.5" stroke="#C87A19" strokeWidth="1.5" />
          <circle cx="200" cy="70" r="12.5" fill="#FAF8F3" stroke="currentColor" strokeWidth="1.75" />
          <circle cx="200" cy="70" r="4.5" stroke="#C87A19" strokeWidth="1.5" />
        </svg>
      );
  }
}

const CATEGORY_CLASS_INDEX: Record<string, string> = {
  HATCHBACK: '01',
  SEDAN: '02',
  SUV: '03',
  TEMPO_TRAVELLER: '04',
};

export function VehicleMedia({ vehicle }: { vehicle: PublicVehicleItem }) {
  const categoryLabel = vehicle.category.replace(/_/g, ' ');
  const classCode = CATEGORY_CLASS_INDEX[vehicle.category] ?? '00';

  if (vehicle.photoUrl) {
    return (
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#E5DFD0] bg-[#F2EDE2]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={vehicle.photoUrl}
          alt={vehicle.name}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute left-3 top-3 rounded-sm border border-[#E5DFD0] bg-[#FAF8F3]/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#111827]">
          {categoryLabel}
        </span>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col overflow-hidden border-b border-[#E5DFD0]">
      {/* Midnight Sapphire Concierge Dossier Bar */}
      <div
        className="flex items-center justify-between px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.18em]"
        style={{ backgroundColor: 'var(--brand-primary)' }}
      >
        <span className="text-[#FAF8F3]">
          <span className="tabular-nums mr-2 text-[#F4B860]">CLASS {classCode}</span>
          {categoryLabel}
        </span>
        <span className="tabular-nums text-[#F4B860]">
          {vehicle.seats} PAX · {vehicle.hasAc === false ? 'NON-AC' : 'AC'}
        </span>
      </div>

      {/* Architectural Elevation Plate */}
      <div
        className="flex flex-col items-center justify-center bg-[#F2EDE2] px-6 py-5"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(11,31,51,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(11,31,51,0.045) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      >
        <CategorySpecSilhouette category={vehicle.category} />
        <p className="mt-2 text-center text-[10px] font-semibold uppercase tracking-[0.16em] text-[#525866]">
          Category Specification · Confirmed on Dispatch
        </p>
      </div>
    </div>
  );
}
