import { ArrowLeft } from 'lucide-react';
import type { Currency, DivingPackage, Language } from '../types';
import { TRANSLATIONS } from '../data/translations';
import { SnorkelingDivingCard } from './SnorkelingDivingCard';

interface SnorkelingDivingPageProps {
  packages: DivingPackage[];
  language: Language;
  currency: Currency;
  onBackHome: () => void;
  onViewDetails: (item: DivingPackage) => void;
  onBook: (itemId: string) => void;
}

export function SnorkelingDivingPage({
  packages,
  language,
  currency,
  onBackHome,
  onViewDetails,
  onBook,
}: SnorkelingDivingPageProps) {
  const t = TRANSLATIONS[language];

  const copy =
    language === 'en'
      ? {
          back: 'Back to Home',
          total: (count: number) => `${count} packages`,
        }
      : language === 'de'
        ? {
            back: 'Zur Startseite',
            total: (count: number) => `${count} Pakete`,
          }
        : language === 'ja'
          ? {
              back: 'ホームへ戻る',
              total: (count: number) => `${count}件のプラン`,
            }
          : {
              back: 'Kembali ke Beranda',
              total: (count: number) => `${count} paket`,
            };

  return (
    <main className="flex-1 bg-[#f6faf9] pb-20 md:pb-12">
      {/* Page Hero Banner */}
      <div className="border-b border-[#d4e5e2] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4e5e2] bg-[#f6faf9] px-3 py-1.5 text-xs font-semibold text-[#062844] transition-colors hover:bg-[#e8f2f0]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            {copy.back}
          </button>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold tracking-wide text-[#0a7e8c]">
                {t.sections.divingEyebrow}
              </p>
              <h1 className="mt-0.5 font-display text-2xl font-semibold tracking-tight text-[#062844] sm:text-3xl">
                {t.sections.divingTitle}
              </h1>
              <p className="mt-1.5 text-xs leading-relaxed text-[#4a6572] sm:text-sm">
                {t.sections.divingSubtitle}
              </p>
            </div>
            <p className="text-xs font-medium text-[#4a6572] tabular-nums">
              {copy.total(packages.length)}
            </p>
          </div>
        </div>
      </div>

      {/* All Snorkeling & Diving Grid */}
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {packages.length === 0 ? (
          <p className="text-sm text-[#4a6572]">{t.common.emptyState}</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {packages.map((item) => (
              <SnorkelingDivingCard
                key={item.id}
                item={item}
                language={language}
                currency={currency}
                shareUrl={`${window.location.origin}${window.location.pathname}#snorkeling-diving`}
                onViewDetails={onViewDetails}
                onBook={onBook}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
