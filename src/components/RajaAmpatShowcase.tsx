import { useState } from 'react';
import { ArrowUpRight, Compass, Calendar, Ship, ShieldAlert } from 'lucide-react';
import type { Language } from '../types';
import {
  RAJA_AMPAT_ATTRACTIONS,
  RAJA_AMPAT_UPDATES_2026,
  SHOWCASE_COPY,
  type UpdateTabKey,
} from '../data/rajaAmpat2026';
import { ResilientImage } from './ResilientImage';

interface RajaAmpatShowcaseProps {
  language: Language;
  onNavigateSection: (sectionId: string) => void;
  onOpenBooking: () => void;
}

const TAB_ICONS: Record<UpdateTabKey, typeof ShieldAlert> = {
  fees: ShieldAlert,
  ferry: Ship,
  seasons: Calendar,
};

export function RajaAmpatShowcase({
  language,
  onNavigateSection,
  onOpenBooking,
}: RajaAmpatShowcaseProps) {
  const [activeTab, setActiveTab] = useState<UpdateTabKey>('fees');
  const currentUpdate =
    RAJA_AMPAT_UPDATES_2026.find((item) => item.key === activeTab) ??
    RAJA_AMPAT_UPDATES_2026[0];

  const attractions = RAJA_AMPAT_ATTRACTIONS;

  return (
    <>
      {/* Part 1: Raja Ampat Highlights (Compact 3-Column Visual Strip) */}
      <section
        id="explore"
        className="mx-auto max-w-7xl scroll-mt-16 px-4 py-9 sm:px-6 sm:py-12 lg:px-8"
      >
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <p className="text-xs font-semibold tracking-wide text-[#0a7e8c]">
              {SHOWCASE_COPY.attractionsEyebrow[language]}
            </p>
            <h2 className="mt-1 font-display text-xl font-semibold tracking-tight text-[#062844] sm:text-2xl">
              {SHOWCASE_COPY.attractionsTitle[language]}
            </h2>
          </div>
          <p className="max-w-sm text-xs leading-relaxed text-[#4a6572] sm:text-right sm:text-sm">
            {SHOWCASE_COPY.attractionsSubtitle[language]}
          </p>
        </div>

        <div className="mt-5 grid gap-3.5 sm:grid-cols-3 lg:gap-4">
          {attractions.map((item) => (
            <article
              key={item.id}
              className="group relative flex min-h-[195px] flex-col justify-end overflow-hidden rounded-xl bg-[#062844] sm:min-h-[215px]"
            >
              <ResilientImage
                src={item.imageUrl}
                alt={item.title[language]}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                fallbackLabel={item.title[language]}
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#041b30]/94 via-[#041b30]/68 to-[#041b30]/22"
                aria-hidden="true"
              />
              <div className="relative z-10 p-4">
                <p className="text-[11px] font-medium text-[#a7f3d0]">
                  {item.kicker[language]}
                </p>
                <h3 className="mt-1 font-display text-base font-semibold leading-snug text-white sm:text-lg">
                  {item.title[language]}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#dbecef]">
                  {item.description[language]}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigateSection(item.targetSection)}
                  className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-white underline-offset-4 transition-colors hover:text-[#a7f3d0] hover:underline"
                >
                  {item.ctaLabel[language]}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Part 2: Latest Raja Ampat 2026 Updates (Compact Tabbed Briefing) */}
      <section
        id="updates-2026"
        className="scroll-mt-16 border-y border-[#d4e5e2] bg-white py-9 sm:py-12"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div className="max-w-xl">
              <p className="text-xs font-semibold tracking-wide text-[#14845b]">
                {SHOWCASE_COPY.updatesEyebrow[language]}
              </p>
              <h2 className="mt-1 font-display text-xl font-semibold tracking-tight text-[#062844] sm:text-2xl">
                {SHOWCASE_COPY.updatesTitle[language]}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#4a6572] sm:text-sm">
                {SHOWCASE_COPY.updatesSubtitle[language]}
              </p>
            </div>

            {/* Interactive Tab Switcher (all 3 tabs visible on mobile and desktop) */}
            <div
              role="tablist"
              aria-label="Raja Ampat 2026 travel updates"
              className="grid w-full grid-cols-3 gap-1 rounded-xl bg-[#e8f2f0] p-1 lg:inline-flex lg:w-auto lg:shrink-0"
            >
              {RAJA_AMPAT_UPDATES_2026.map((tab) => {
                const Icon = TAB_ICONS[tab.key];
                const active = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.key)}
                    className={`inline-flex min-h-[38px] min-w-0 items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-colors sm:min-h-0 sm:gap-1.5 sm:px-3 sm:text-xs whitespace-nowrap ${
                      active
                        ? 'bg-[#062844] text-white shadow-sm'
                        : 'text-[#365160] hover:bg-white/70 hover:text-[#062844]'
                    }`}
                  >
                    <Icon className="hidden h-3.5 w-3.5 shrink-0 sm:inline-block" aria-hidden="true" />
                    <span className="truncate">{tab.label[language]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mt-4 max-w-3xl text-xs leading-relaxed text-[#365160] sm:text-sm">
            {currentUpdate.intro[language]}
          </p>

          {/* Compact Hairline Grid */}
          <div
            role="tabpanel"
            className="mt-4 grid gap-x-8 border-t border-[#d4e5e2] sm:grid-cols-2"
          >
            {currentUpdate.entries.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col justify-between gap-1 border-b border-[#e4efed] py-3.5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#062844]">
                    {entry.label[language]}
                  </h3>
                  <span className="font-mono text-xs font-semibold text-[#0a7e8c] tabular-nums">
                    {entry.value[language]}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[#4a6572]">
                  {entry.detail[language]}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <p className="max-w-2xl text-[11px] leading-relaxed text-[#4a6572]">
              {SHOWCASE_COPY.updatesNote[language]}
            </p>
            <button
              type="button"
              onClick={onOpenBooking}
              className="inline-flex min-h-[40px] w-full shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#14845b] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0f6b49] sm:min-h-0 sm:w-auto whitespace-nowrap"
            >
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              {SHOWCASE_COPY.askTeamCta[language]}
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
