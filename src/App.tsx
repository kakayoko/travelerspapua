/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, Compass, Images, ShieldCheck, Users } from 'lucide-react';
import type {
  AccommodationType,
  CatalogData,
  Currency,
  DiveType,
  ItemCategory,
  Language,
} from './types';
import { TRANSLATIONS } from './data/translations';
import { SEED_CATALOG } from './data/seedData';
import { formatPrice, getLocalizedValue, isPromoActive } from './utils/booking';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ResilientImage } from './components/ResilientImage';
import { ArchipelagoRouteSvg } from './components/ArchipelagoRouteSvg';
import {
  type DetailSelection,
  ItemDetailModal,
} from './components/ItemDetailModal';
import { PromoPopupModal } from './components/PromoPopupModal';
import { BookingModal } from './components/BookingModal';
import { AdminPanel } from './components/AdminPanel';
import { Footer } from './components/Footer';
import { RajaAmpatShowcase } from './components/RajaAmpatShowcase';
import { MobileBottomNav } from './components/MobileBottomNav';
import { ShareButton } from './components/ShareButton';
import { AccommodationCard } from './components/AccommodationCard';
import { AccommodationsPage } from './components/AccommodationsPage';

function resolveViewFromHash(hash: string): 'home' | 'accommodations' | 'admin' {
  if (hash === '#admin') return 'admin';
  if (hash === '#akomodasi' || hash === '#accommodations') return 'accommodations';
  return 'home';
}

export default function App() {
  const [language, setLanguage] = useState<Language>('id');
  const [currency, setCurrency] = useState<Currency>('IDR');
  const [view, setView] = useState<'home' | 'accommodations' | 'admin'>(() =>
    resolveViewFromHash(window.location.hash)
  );

  const [catalog, setCatalog] = useState<CatalogData>(SEED_CATALOG);
  const [loadError, setLoadError] = useState('');
  const [loading, setLoading] = useState(true);

  const [detailSelection, setDetailSelection] = useState<DetailSelection | null>(null);
  const [promoOpen, setPromoOpen] = useState(false);
  const [promoDismissed, setPromoDismissed] = useState(false);

  const [bookingState, setBookingState] = useState<{
    open: boolean;
    category: ItemCategory;
    itemId?: string;
    applyPromo?: boolean;
  }>({ open: false, category: 'trip' });

  // In-memory Bearer session token for Admin (never persisted in localStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const [diveFilter, setDiveFilter] = useState<'all' | DiveType>('all');

  const t = TRANSLATIONS[language];

  const diveFilterLabels: Record<'all' | DiveType, string> =
    language === 'en'
      ? { all: 'All', fundive: 'Fun Dive', course: 'Course', liveaboard: 'Liveaboard' }
      : language === 'de'
        ? { all: 'Alle', fundive: 'Fun Dive', course: 'Kurs', liveaboard: 'Safari / Liveaboard' }
        : language === 'ja'
          ? { all: 'すべて', fundive: 'ファンダイブ', course: '講習', liveaboard: 'サファリ' }
          : { all: 'Semua', fundive: 'Fun Dive', course: 'Kursus', liveaboard: 'Liveaboard' };

  // Homepage only shows a compact highlight (diverse sample), never the entire accommodation list
  const highlightedHomestays = (() => {
    const all = catalog.homestays;
    if (all.length === 0) return [];
    const maxHighlight = all.length > 3 ? 3 : Math.max(1, all.length - 1);
    const picked: typeof all = [];
    const preferredOrder: AccommodationType[] = ['homestay', 'resort', 'penginapan'];
    for (const type of preferredOrder) {
      if (picked.length >= maxHighlight) break;
      const match = all.find(
        (s) => (s.accommodationType || 'homestay') === type && !picked.some((p) => p.id === s.id)
      );
      if (match) picked.push(match);
    }
    for (const stay of all) {
      if (picked.length >= maxHighlight) break;
      if (!picked.some((p) => p.id === stay.id)) picked.push(stay);
    }
    return picked;
  })();

  const filteredDiving =
    diveFilter === 'all'
      ? catalog.diving
      : catalog.diving.filter((dive) => (dive.diveType || 'fundive') === diveFilter);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await fetch('/api/catalog');
      if (!res.ok) throw new Error('Failed to load');
      const data = (await res.json()) as CatalogData;
      setCatalog(data);
    } catch {
      setLoadError('load_error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  // Keep hash synchronized with SPA view
  useEffect(() => {
    const onHash = () => {
      setView(resolveViewFromHash(window.location.hash));
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Ensure standalone views always start at the top so content clears the sticky header
  useEffect(() => {
    if (view === 'admin' || view === 'accommodations') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [view]);

  const promoActive = isPromoActive(catalog.promo);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  // Subtle dwell promo popup (never fires immediately on page load; 14s dwell)
  useEffect(() => {
    if (view !== 'home' || !promoActive || promoDismissed) return;
    const timer = window.setTimeout(() => {
      if (!detailSelection && !bookingState.open) {
        setPromoOpen(true);
      }
    }, 14000);
    return () => window.clearTimeout(timer);
  }, [view, promoActive, promoDismissed, detailSelection, bookingState.open]);

  // Never stack promo popup over detail or booking modals
  useEffect(() => {
    if (detailSelection || bookingState.open) {
      setPromoOpen(false);
    }
  }, [detailSelection, bookingState.open]);

  const openAdmin = () => {
    window.location.hash = '#admin';
    setView('admin');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openAccommodations = () => {
    window.location.hash = '#akomodasi';
    setView('accommodations');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const goHome = () => {
    if (
      window.location.hash === '#admin' ||
      window.location.hash === '#akomodasi' ||
      window.location.hash === '#accommodations'
    ) {
      history.replaceState(null, '', window.location.pathname);
    }
    setView('home');
  };

  const navigateSection = (sectionId: string) => {
    if (sectionId === 'homestays' || sectionId === 'accommodations') {
      openAccommodations();
      return;
    }
    goHome();
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 40);
  };

  const openBooking = (
    category: ItemCategory = 'trip',
    itemId?: string,
    applyPromo = false
  ) => {
    setPromoOpen(false);
    setBookingState({ open: true, category, itemId, applyPromo });
  };

  const viewAllAccommodationsLabel =
    language === 'en'
      ? `View All Accommodations (${catalog.homestays.length})`
      : language === 'de'
        ? `Alle Unterkünfte ansehen (${catalog.homestays.length})`
        : language === 'ja'
          ? `すべての宿泊施設を見る (${catalog.homestays.length})`
          : `Lihat Semua Akomodasi (${catalog.homestays.length})`;

  const highlightSubtitle =
    language === 'en'
      ? 'A curated preview of stays across Raja Ampat. Open the Accommodations page to browse every homestay, resort, and guesthouse.'
      : language === 'de'
        ? 'Eine kleine Auswahl in Raja Ampat. Öffnen Sie die Unterkunftsseite für alle Homestays, Resorts und Gästehäuser.'
        : language === 'ja'
          ? 'ラジャアンパットの宿泊施設から一部をピックアップ。全件・検索・比較は宿泊施設ページでご覧いただけます。'
          : 'Cuplikan pilihan menginap di Raja Ampat. Buka halaman Akomodasi untuk melihat semua homestay, resort, dan penginapan lengkap.';

  return (
    <div className="flex min-h-screen flex-col bg-[#f6faf9] text-[#173142]">
      <Header
        language={language}
        currency={currency}
        activeView={view}
        onLanguageChange={setLanguage}
        onCurrencyChange={setCurrency}
        onOpenBooking={() => openBooking('trip')}
        onOpenAdmin={openAdmin}
        onOpenAccommodations={openAccommodations}
        onGoHome={goHome}
      />

      {view === 'admin' ? (
        <div className="flex-1">
          <AdminPanel
            catalog={catalog}
            language={language}
            token={adminToken}
            onTokenChange={setAdminToken}
            onCatalogUpdated={setCatalog}
            onBackToSite={goHome}
          />
        </div>
      ) : view === 'accommodations' ? (
        <AccommodationsPage
          homestays={catalog.homestays}
          language={language}
          currency={currency}
          onBackHome={goHome}
          onViewDetails={(stay) =>
            setDetailSelection({ category: 'homestay', item: stay })
          }
          onBook={(stayId) => openBooking('homestay', stayId)}
        />
      ) : (
        <main className="flex-1">
          <HeroSection
            language={language}
            currency={currency}
            promo={catalog.promo}
            onLanguageChange={setLanguage}
            onCurrencyChange={setCurrency}
            onOpenBooking={() => openBooking('trip')}
            onOpenPromo={() => setPromoOpen(true)}
          />

          <RajaAmpatShowcase
            language={language}
            onNavigateSection={navigateSection}
            onOpenBooking={() => openBooking('trip')}
          />

          {loadError && !loading && (
            <div className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50 px-5 py-3 text-sm text-amber-900">
                <span>{t.common.loadError}</span>
                <button
                  type="button"
                  onClick={loadCatalog}
                  className="font-semibold underline underline-offset-4"
                >
                  {t.common.retry}
                </button>
              </div>
            </div>
          )}

          {/* Dedicated Promo Trip Section (separated from Curated Expeditions) */}
          {promoActive && (() => {
            const promoTitle = getLocalizedValue(catalog.promo.title, language);
            const promoSubtitle = getLocalizedValue(catalog.promo.subtitle, language);
            const promoCta = getLocalizedValue(catalog.promo.ctaLabel, language);

            return (
              <section
                id="promo"
                className="scroll-mt-16 border-b border-[#cde4dc] bg-[#edf7f4]"
              >
                <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4 lg:px-8">
                  <button
                    type="button"
                    onClick={() => setPromoOpen(true)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <div className="h-12 w-18 shrink-0 overflow-hidden rounded-lg bg-[#062844] sm:h-14 sm:w-20">
                      <ResilientImage
                        src={catalog.promo.imageUrl}
                        alt={promoTitle}
                        className="h-full w-full object-cover"
                        fallbackLabel={promoTitle}
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-[#14845b]">
                        {t.modal.promoLabel}
                        {catalog.promo.discountPercent > 0
                          ? ` · -${catalog.promo.discountPercent}%`
                          : ''}
                        {catalog.promo.validUntil ? ` · ${catalog.promo.validUntil}` : ''}
                      </p>
                      <h3 className="truncate font-display text-sm font-semibold text-[#062844] sm:text-base">
                        {promoTitle}
                      </h3>
                      <p className="line-clamp-1 text-xs text-[#4a6572]">{promoSubtitle}</p>
                    </div>
                  </button>

                  <div className="flex shrink-0 items-center gap-2 sm:pl-2">
                    <ShareButton
                      title={`${promoTitle}${catalog.promo.discountPercent > 0 ? ` (-${catalog.promo.discountPercent}%)` : ''}`}
                      text={promoSubtitle}
                      url={`${window.location.origin}${window.location.pathname}#promo`}
                      language={language}
                      variant="outline"
                      className="h-8 flex-1 sm:flex-initial"
                    />
                    <button
                      type="button"
                      onClick={() => openBooking('trip', catalog.promo.tripId, true)}
                      className="inline-flex h-8 flex-1 items-center justify-center rounded-lg bg-[#14845b] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0f6b49] whitespace-nowrap shrink-0 sm:flex-initial"
                    >
                      {promoCta}
                    </button>
                  </div>
                </div>
              </section>
            );
          })()}

          {/* Section 1: Trip Packages (Compact & Neat Equal Grid) */}
          <section
            id="trips"
            className="mx-auto max-w-7xl scroll-mt-16 px-4 py-8 sm:px-6 sm:py-10 lg:px-8"
          >
            <div className="max-w-xl">
              <p className="text-[11px] font-semibold tracking-wide text-[#0a7e8c]">
                {t.sections.tripsEyebrow}
              </p>
              <h2 className="mt-0.5 font-display text-xl font-semibold tracking-tight text-[#062844] sm:text-2xl">
                {t.sections.tripsTitle}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#4a6572] sm:text-sm">
                {t.sections.tripsSubtitle}
              </p>
            </div>

            {catalog.trips.length === 0 ? (
              <p className="mt-5 text-sm text-[#4a6572]">{t.common.emptyState}</p>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-3.5">
                {catalog.trips.map((trip) => {
                  const title = getLocalizedValue(trip.title, language);
                  const summary = getLocalizedValue(trip.summary, language);
                  const duration = getLocalizedValue(trip.durationLabel, language);

                  return (
                    <article
                      key={trip.id}
                      className="group flex flex-col overflow-hidden rounded-xl border border-[#d4e5e2] bg-white transition-shadow duration-200 hover:shadow-md"
                    >
                      <div className="relative h-28 w-full overflow-hidden sm:h-32">
                        {trip.routeStyle === 'photo' ? (
                          <ResilientImage
                            src={trip.imageUrl}
                            alt={title}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                            fallbackLabel={title}
                          />
                        ) : (
                          <ArchipelagoRouteSvg variant={trip.routeStyle} />
                        )}
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-3">
                        <div>
                          <p className="truncate text-[10px] font-medium text-[#0a7e8c]">
                            {trip.featured ? `${t.card.featured} · ` : ''}
                            {trip.location} · {duration}
                          </p>
                          <h3 className="mt-0.5 line-clamp-2 font-display text-[15px] font-semibold leading-snug text-[#062844]">
                            {title}
                          </h3>
                          <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#4a6572]">
                            {summary}
                          </p>
                          <p className="mt-1.5 text-[10px] text-[#4a6572]">
                            {t.card.maxGuests} {trip.maxGuests} ·{' '}
                            {language === 'en'
                              ? `${trip.itinerary.length} Days`
                              : language === 'de'
                                ? `${trip.itinerary.length} Tage`
                                : language === 'ja'
                                  ? `${trip.itinerary.length}日間`
                                  : `${trip.itinerary.length} Hari`}
                          </p>
                        </div>

                        <div className="mt-2.5 border-t border-[#e8f1ef] pt-2.5">
                          <div className="flex items-baseline justify-between gap-2">
                            <p className="font-mono text-sm font-semibold text-[#062844] tabular-nums">
                              {formatPrice(trip.priceIdr, currency)}
                            </p>
                            <p className="text-[10px] text-[#4a6572]">{t.card.perPerson}</p>
                          </div>

                          <div className="mt-2 flex items-center gap-1.5">
                            <ShareButton
                              title={title}
                              text={`${trip.location} · ${duration} · ${formatPrice(trip.priceIdr, currency)}`}
                              url={`${window.location.origin}${window.location.pathname}#trips`}
                              language={language}
                              variant="icon"
                              className="h-7 w-7"
                            />
                            <button
                              type="button"
                              onClick={() => setDetailSelection({ category: 'trip', item: trip })}
                              className="h-7 flex-1 rounded-lg border border-[#c3d9d5] bg-white px-2 text-[11px] font-semibold text-[#062844] transition-colors hover:bg-[#edf5f4] whitespace-nowrap"
                            >
                              {t.card.viewDetails}
                            </button>
                            <button
                              type="button"
                              onClick={() => openBooking('trip', trip.id)}
                              className="h-7 flex-1 rounded-lg bg-[#14845b] px-2.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#0f6b49] whitespace-nowrap"
                            >
                              {t.card.bookThis}
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Section 2: Akomodasi Highlight (Only a sample on homepage; full page lives at #akomodasi) */}
          <section
            id="homestays"
            className="scroll-mt-16 border-y border-[#d4e5e2] bg-white py-8 sm:py-10"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div className="max-w-xl">
                  <p className="text-[11px] font-semibold tracking-wide text-[#14845b]">
                    {t.sections.homestaysEyebrow}
                  </p>
                  <h2 className="mt-0.5 font-display text-xl font-semibold tracking-tight text-[#062844] sm:text-2xl">
                    {language === 'en'
                      ? 'Featured Stays'
                      : language === 'de'
                        ? 'Ausgewählte Unterkünfte'
                        : language === 'ja'
                          ? 'ピックアップ宿泊施設'
                          : 'Highlight Akomodasi'}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#4a6572] sm:text-sm">
                    {highlightSubtitle}
                  </p>
                </div>

                {catalog.homestays.length > 0 && (
                  <button
                    type="button"
                    onClick={openAccommodations}
                    className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 self-start rounded-lg bg-[#062844] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0a3673] sm:self-end whitespace-nowrap"
                  >
                    {viewAllAccommodationsLabel}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              {highlightedHomestays.length === 0 ? (
                <p className="mt-5 text-sm text-[#4a6572]">{t.common.emptyState}</p>
              ) : (
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {highlightedHomestays.map((stay) => (
                    <AccommodationCard
                      key={stay.id}
                      stay={stay}
                      language={language}
                      currency={currency}
                      shareUrl={`${window.location.origin}${window.location.pathname}#akomodasi`}
                      onViewDetails={(selected) =>
                        setDetailSelection({ category: 'homestay', item: selected })
                      }
                      onBook={(stayId) => openBooking('homestay', stayId)}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Section 3: Diving Packages (Compact 4-Column Filterable Grid) */}
          <section
            id="diving"
            className="mx-auto max-w-7xl scroll-mt-16 px-4 py-8 sm:px-6 sm:py-10 lg:px-8"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-xl">
                <p className="text-[11px] font-semibold tracking-wide text-[#0a7e8c]">
                  {t.sections.divingEyebrow}
                </p>
                <h2 className="mt-0.5 font-display text-xl font-semibold tracking-tight text-[#062844] sm:text-2xl">
                  {t.sections.divingTitle}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#4a6572] sm:text-sm">
                  {t.sections.divingSubtitle}
                </p>
              </div>

              {/* Segmented diving filter */}
              <div
                className="inline-flex flex-wrap gap-1 self-start rounded-lg border border-[#d4e5e2] bg-white p-1 sm:self-end"
                role="tablist"
                aria-label={t.sections.divingTitle}
              >
                {(['all', 'fundive', 'course', 'liveaboard'] as const).map((key) => {
                  const active = diveFilter === key;
                  const count =
                    key === 'all'
                      ? catalog.diving.length
                      : catalog.diving.filter((d) => (d.diveType || 'fundive') === key)
                          .length;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setDiveFilter(key)}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#0a7e8c] text-white shadow-sm'
                          : 'text-[#365160] hover:bg-[#edf5f4]'
                      }`}
                    >
                      {diveFilterLabels[key]} ({count})
                    </button>
                  );
                })}
              </div>
            </div>

            {filteredDiving.length === 0 ? (
              <p className="mt-5 text-sm text-[#4a6572]">{t.common.emptyState}</p>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {filteredDiving.map((dive) => {
                  const title = getLocalizedValue(dive.title, language);
                  const summary = getLocalizedValue(dive.summary, language);
                  const subtype = dive.diveType || 'fundive';
                  const duration = dive.durationLabel
                    ? getLocalizedValue(dive.durationLabel, language)
                    : '';
                  const photoCount = Math.max(
                    dive.gallery?.length || 0,
                    dive.imageUrl ? 1 : 0
                  );
                  const previewItems = dive.highlights.slice(0, 3);
                  const remainingItems = Math.max(
                    0,
                    dive.highlights.length - previewItems.length
                  );

                  return (
                    <article
                      key={dive.id}
                      className="group flex flex-col overflow-hidden rounded-xl border border-[#d4e5e2] bg-white transition-shadow duration-200 hover:shadow-md"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setDetailSelection({ category: 'diving', item: dive })
                        }
                        className="relative h-28 w-full overflow-hidden text-left sm:h-32"
                      >
                        <ResilientImage
                          src={dive.imageUrl}
                          alt={title}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                          fallbackLabel={title}
                        />
                        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-1.5 p-2">
                          <span className="rounded-md bg-[#0a7e8c]/90 px-1.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                            {diveFilterLabels[subtype]}
                          </span>
                          {photoCount > 1 && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-black/60 px-1.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-xs tabular-nums">
                              <Images className="h-2.5 w-2.5" aria-hidden="true" />
                              {photoCount}
                            </span>
                          )}
                        </div>
                      </button>

                      <div className="flex flex-1 flex-col justify-between p-3">
                        <div>
                          <p className="truncate text-[10px] font-medium text-[#0a7e8c]">
                            {dive.site}
                            {duration ? ` · ${duration}` : ''}
                          </p>
                          <h3 className="mt-0.5 line-clamp-2 font-display text-[15px] font-semibold leading-snug text-[#062844]">
                            {title}
                          </h3>
                          <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#4a6572]">
                            {summary}
                          </p>

                          <div className="mt-2 space-y-0.5 text-[10px] text-[#365160]">
                            <p className="truncate font-medium">
                              {dive.divesCount} {t.card.dives} · {dive.maxDepthMeters}m ·{' '}
                              {dive.level}
                            </p>
                            {dive.gearIncluded && (
                              <p className="truncate font-medium text-[#14845b]">
                                {t.card.gearIncluded}
                              </p>
                            )}
                          </div>

                          {previewItems.length > 0 && (
                            <ul className="mt-2 space-y-0.5 border-t border-[#e8f1ef] pt-2 text-[10px] leading-snug text-[#365160]">
                              {previewItems.map((hl, idx) => (
                                <li key={`${hl}-${idx}`} className="truncate">
                                  • {hl}
                                </li>
                              ))}
                              {remainingItems > 0 && (
                                <li className="font-semibold text-[#0a7e8c]">
                                  +{remainingItems}{' '}
                                  {language === 'en'
                                    ? 'more details'
                                    : language === 'de'
                                      ? 'weitere Details'
                                      : language === 'ja'
                                        ? '件の詳細'
                                        : 'detail lainnya'}
                                </li>
                              )}
                            </ul>
                          )}
                        </div>

                        <div className="mt-2.5 border-t border-[#e8f1ef] pt-2.5">
                          <div className="flex items-baseline justify-between gap-2">
                            <p className="font-mono text-sm font-semibold text-[#062844] tabular-nums">
                              {formatPrice(dive.priceIdr, currency)}
                            </p>
                            <p className="text-[10px] text-[#4a6572]">{t.card.perPerson}</p>
                          </div>
                          <div className="mt-2 flex items-center gap-1.5">
                            <ShareButton
                              title={title}
                              text={`${dive.site} · ${dive.divesCount} ${t.card.dives} · ${formatPrice(dive.priceIdr, currency)}`}
                              url={`${window.location.origin}${window.location.pathname}#diving`}
                              language={language}
                              variant="icon"
                              className="h-7 w-7"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setDetailSelection({ category: 'diving', item: dive })
                              }
                              className="h-7 flex-1 rounded-lg border border-[#c3d9d5] bg-white px-2 text-[11px] font-semibold text-[#062844] transition-colors hover:bg-[#edf5f4] whitespace-nowrap"
                            >
                              {t.card.viewDetails}
                            </button>
                            <button
                              type="button"
                              onClick={() => openBooking('diving', dive.id)}
                              className="h-7 flex-1 rounded-lg bg-[#0a7e8c] px-2.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#0e4f7a] whitespace-nowrap"
                            >
                              {t.card.bookThis}
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Section 4: About travelespapua.com */}
          <section
            id="about"
            className="border-t border-[#d4e5e2] bg-white py-9 sm:py-12"
          >
            <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold tracking-wide text-[#14845b]">
                  {t.sections.aboutEyebrow}
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-[#062844] sm:text-3xl">
                  {t.sections.aboutTitle}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4a6572]">
                  {t.sections.aboutBody}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
                <div className="border-t border-[#d4e5e2] pt-3">
                  <ShieldCheck className="h-4 w-4 text-[#14845b]" aria-hidden="true" />
                  <h3 className="mt-2 text-xs font-semibold text-[#062844] sm:text-sm">
                    {t.sections.aboutPoint1Title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#4a6572]">
                    {t.sections.aboutPoint1Text}
                  </p>
                </div>
                <div className="border-t border-[#d4e5e2] pt-3">
                  <Users className="h-4 w-4 text-[#0a7e8c]" aria-hidden="true" />
                  <h3 className="mt-2 text-xs font-semibold text-[#062844] sm:text-sm">
                    {t.sections.aboutPoint2Title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#4a6572]">
                    {t.sections.aboutPoint2Text}
                  </p>
                </div>
                <div className="border-t border-[#d4e5e2] pt-3">
                  <Compass className="h-4 w-4 text-[#062844]" aria-hidden="true" />
                  <h3 className="mt-2 text-xs font-semibold text-[#062844] sm:text-sm">
                    {t.sections.aboutPoint3Title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#4a6572]">
                    {t.sections.aboutPoint3Text}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Section 5: Online Booking Callout */}
          <section className="bg-gradient-to-br from-[#062844] via-[#0b4768] to-[#0f6b49] py-10 text-white sm:py-12">
            <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
              <div className="max-w-2xl">
                <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  {t.sections.bookingBannerTitle}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#d7eff0]">
                  {t.sections.bookingBannerSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => openBooking('trip')}
                className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-[#062844] transition-colors hover:bg-[#e8f6f4] whitespace-nowrap"
              >
                {t.sections.bookingBannerCta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </section>
        </main>
      )}

      <Footer
        language={language}
        onLanguageChange={setLanguage}
        onOpenAdmin={openAdmin}
        onOpenBooking={() => openBooking('trip')}
        onNavigateSection={navigateSection}
      />

      {view === 'home' && (
        <MobileBottomNav
          language={language}
          onNavigateSection={navigateSection}
          onOpenBooking={() => openBooking('trip')}
        />
      )}

      <ItemDetailModal
        selection={detailSelection}
        language={language}
        currency={currency}
        onClose={() => setDetailSelection(null)}
        onBook={(category, id) => openBooking(category, id)}
      />

      <PromoPopupModal
        open={promoOpen}
        promo={catalog.promo}
        language={language}
        onClose={() => {
          setPromoOpen(false);
          setPromoDismissed(true);
        }}
        onClaim={(tripId) => {
          setPromoDismissed(true);
          openBooking('trip', tripId, true);
        }}
      />

      <BookingModal
        open={bookingState.open}
        catalog={catalog}
        language={language}
        currency={currency}
        initialCategory={bookingState.category}
        initialItemId={bookingState.itemId}
        applyPromo={bookingState.applyPromo}
        onClose={() => setBookingState((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
}
