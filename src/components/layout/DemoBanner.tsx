import { AlertTriangle } from 'lucide-react';

interface DemoBannerProps {
  appMode: 'demo' | 'development' | 'production';
  isPlaceholder: boolean;
}

export function DemoBanner({ appMode, isPlaceholder }: DemoBannerProps) {
  if (appMode === 'production' && !isPlaceholder) {
    return null;
  }

  return (
    <div
      role="status"
      className="border-b border-amber-300 bg-amber-50 px-4 py-2 text-xs text-amber-950 sm:text-sm"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 text-center">
        <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
        <span>
          <strong>{appMode === 'demo' ? 'Demonstration Environment:' : 'Placeholder Preview:'}</strong>{' '}
          Contact details, fleet records, and sample packages shown here are synthetic placeholders
          awaiting owner confirmation before live bookings open.
        </span>
      </div>
    </div>
  );
}
