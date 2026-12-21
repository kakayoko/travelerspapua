import { BedDouble, CalendarCheck, Compass, Info, Waves } from 'lucide-react';
import type { Language } from '../types';
import { SHOWCASE_COPY } from '../data/rajaAmpat2026';

interface MobileBottomNavProps {
  language: Language;
  onNavigateSection: (sectionId: string) => void;
  onOpenBooking: () => void;
}

export function MobileBottomNav({
  language,
  onNavigateSection,
  onOpenBooking,
}: MobileBottomNavProps) {
  const labels = SHOWCASE_COPY.mobileNav;

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#d4e5e2] bg-white/95 backdrop-blur-md md:hidden"
    >
      <div className="grid h-[60px] grid-cols-5 items-center px-1">
        <button
          type="button"
          onClick={() => onNavigateSection('updates-2026')}
          className="flex h-full min-w-0 flex-col items-center justify-center gap-0.5 text-[#365160] transition-colors active:text-[#0a7e8c]"
        >
          <Info className="h-[19px] w-[19px]" aria-hidden="true" />
          <span className="truncate pb-0.5 text-[10px] font-medium leading-tight">
            {labels.updates[language]}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateSection('trips')}
          className="flex h-full min-w-0 flex-col items-center justify-center gap-0.5 text-[#365160] transition-colors active:text-[#0a7e8c]"
        >
          <Compass className="h-[19px] w-[19px]" aria-hidden="true" />
          <span className="truncate pb-0.5 text-[10px] font-medium leading-tight">
            {labels.trips[language]}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateSection('homestays')}
          className="flex h-full min-w-0 flex-col items-center justify-center gap-0.5 text-[#365160] transition-colors active:text-[#0a7e8c]"
        >
          <BedDouble className="h-[19px] w-[19px]" aria-hidden="true" />
          <span className="truncate pb-0.5 text-[10px] font-medium leading-tight">
            {labels.homestays[language]}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateSection('diving')}
          className="flex h-full min-w-0 flex-col items-center justify-center gap-0.5 text-[#365160] transition-colors active:text-[#0a7e8c]"
        >
          <Waves className="h-[19px] w-[19px]" aria-hidden="true" />
          <span className="truncate pb-0.5 text-[10px] font-medium leading-tight">
            {labels.diving[language]}
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenBooking}
          className="flex h-full min-w-0 flex-col items-center justify-center gap-0.5 text-[#14845b] transition-colors active:text-[#0f6b49]"
        >
          <CalendarCheck className="h-[19px] w-[19px]" aria-hidden="true" />
          <span className="truncate pb-0.5 text-[10px] font-semibold leading-tight">
            {labels.book[language]}
          </span>
        </button>
      </div>
    </nav>
  );
}
