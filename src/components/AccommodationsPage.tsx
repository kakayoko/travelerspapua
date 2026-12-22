import { useMemo, useState } from 'react';
import { ArrowLeft, Search, X } from 'lucide-react';
import type { AccommodationType, Currency, Homestay, Language } from '../types';
import { TRANSLATIONS } from '../data/translations';
import { getLocalizedValue } from '../utils/booking';
import { AccommodationCard, getAccommodationTypeLabels } from './AccommodationCard';

type SortOption = 'default' | 'price_asc' | 'price_desc';

interface AccommodationsPageProps {
  homestays: Homestay[];
  language: Language;
  currency: Currency;
  onBackHome: () => void;
  onViewDetails: (stay: Homestay) => void;
  onBook: (stayId: string) => void;
}

export function AccommodationsPage({
  homestays,
  language,
  currency,
  onBackHome,
  onViewDetails,
  onBook,
}: AccommodationsPageProps) {
  const t = TRANSLATIONS[language];
  const typeLabels = getAccommodationTypeLabels(language);

  const [filterType, setFilterType] = useState<'all' | AccommodationType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('default');

  const copy =
    language === 'en'
      ? {
          back: 'Back to Home',
          searchPlaceholder: 'Search name, island, or facility...',
          sortLabel: 'Sort',
          sortDefault: 'Recommended',
          sortAsc: 'Lowest price',
          sortDesc: 'Highest price',
          showing: (shown: number, total: number) => `Showing ${shown} of ${total} stays`,
          reset: 'Reset filters',
          emptyFiltered: 'No accommodations match your filter.',
        }
      : language === 'de'
        ? {
            back: 'Zur Startseite',
            searchPlaceholder: 'Name, Insel oder Ausstattung suchen...',
            sortLabel: 'Sortieren',
            sortDefault: 'Empfohlen',
            sortAsc: 'Niedrigster Preis',
            sortDesc: 'Höchster Preis',
            showing: (shown: number, total: number) =>
              `${shown} von ${total} Unterkünften`,
            reset: 'Filter zurücksetzen',
            emptyFiltered: 'Keine passenden Unterkünfte gefunden.',
          }
        : language === 'ja'
          ? {
              back: 'ホームへ戻る',
              searchPlaceholder: '施設名・島・設備で検索...',
              sortLabel: '並び替え',
              sortDefault: 'おすすめ順',
              sortAsc: '料金が安い順',
              sortDesc: '料金が高い順',
              showing: (shown: number, total: number) => `${total}件中 ${shown}件を表示`,
              reset: '条件をリセット',
              emptyFiltered: '条件に一致する宿泊施設がありません。',
            }
          : {
              back: 'Kembali ke Beranda',
              searchPlaceholder: 'Cari nama, pulau, atau fasilitas...',
              sortLabel: 'Urutkan',
              sortDefault: 'Rekomendasi',
              sortAsc: 'Harga terendah',
              sortDesc: 'Harga tertinggi',
              showing: (shown: number, total: number) =>
                `Menampilkan ${shown} dari ${total} akomodasi`,
              reset: 'Reset filter',
              emptyFiltered: 'Tidak ada akomodasi yang sesuai dengan pencarian.',
            };

  const filteredStays = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matched = homestays.filter((stay) => {
      const subtype = stay.accommodationType || 'homestay';
      if (filterType !== 'all' && subtype !== filterType) return false;
      if (!q) return true;
      const haystack = [
        getLocalizedValue(stay.title, language),
        getLocalizedValue(stay.summary, language),
        getLocalizedValue(stay.typeLabel, language),
        stay.island,
        stay.checkInOut || '',
        stay.distanceNote || '',
        ...stay.amenities,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    if (sortBy === 'price_asc') {
      return [...matched].sort((a, b) => a.pricePerNightIdr - b.pricePerNightIdr);
    }
    if (sortBy === 'price_desc') {
      return [...matched].sort((a, b) => b.pricePerNightIdr - a.pricePerNightIdr);
    }
    return matched;
  }, [homestays, filterType, searchQuery, sortBy, language]);

  const hasFilters = filterType !== 'all' || searchQuery.trim() !== '' || sortBy !== 'default';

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
              <p className="text-[11px] font-semibold tracking-wide text-[#14845b]">
                {t.sections.homestaysEyebrow}
              </p>
              <h1 className="mt-0.5 font-display text-2xl font-semibold tracking-tight text-[#062844] sm:text-3xl">
                {t.sections.homestaysTitle}
              </h1>
              <p className="mt-1.5 text-xs leading-relaxed text-[#4a6572] sm:text-sm">
                {t.sections.homestaysSubtitle}
              </p>
            </div>
            <p className="text-xs font-medium text-[#4a6572] tabular-nums">
              {copy.showing(filteredStays.length, homestays.length)}
            </p>
          </div>

          {/* Filter Toolbar */}
          <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div
              className="inline-flex flex-wrap gap-1 self-start rounded-lg border border-[#d4e5e2] bg-[#f4f9f8] p-1"
              role="tablist"
              aria-label={t.sections.homestaysTitle}
            >
              {(['all', 'homestay', 'resort', 'penginapan'] as const).map((key) => {
                const active = filterType === key;
                const count =
                  key === 'all'
                    ? homestays.length
                    : homestays.filter(
                        (s) => (s.accommodationType || 'homestay') === key
                      ).length;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilterType(key)}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#062844] text-white shadow-sm'
                        : 'text-[#365160] hover:bg-white'
                    }`}
                  >
                    {typeLabels[key]} ({count})
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative flex-1 sm:w-64 sm:flex-initial">
                <Search
                  className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#4a6572]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={copy.searchPlaceholder}
                  className="h-9 w-full rounded-lg border border-[#c3d9d5] bg-white pl-8 pr-7 text-xs text-[#062844] placeholder:text-[#6f8691] focus:border-[#0a7e8c] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#4a6572] hover:text-[#062844]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <select
                aria-label={copy.sortLabel}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-9 rounded-lg border border-[#c3d9d5] bg-white px-2.5 text-xs font-medium text-[#062844] focus:border-[#0a7e8c] focus:outline-none"
              >
                <option value="default">{copy.sortDefault}</option>
                <option value="price_asc">{copy.sortAsc}</option>
                <option value="price_desc">{copy.sortDesc}</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* All Accommodations Grid */}
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {homestays.length === 0 ? (
          <p className="text-sm text-[#4a6572]">{t.common.emptyState}</p>
        ) : filteredStays.length === 0 ? (
          <div className="rounded-xl border border-[#d4e5e2] bg-white px-6 py-10 text-center">
            <p className="text-sm text-[#4a6572]">{copy.emptyFiltered}</p>
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setFilterType('all');
                  setSearchQuery('');
                  setSortBy('default');
                }}
                className="mt-3 rounded-lg bg-[#062844] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0a3673]"
              >
                {copy.reset}
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {filteredStays.map((stay) => (
              <AccommodationCard
                key={stay.id}
                stay={stay}
                language={language}
                currency={currency}
                shareUrl={`${window.location.origin}${window.location.pathname}#akomodasi`}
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
