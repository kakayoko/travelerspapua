/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, Compass, ShieldCheck, Users } from 'lucide-react';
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
import { SnorkelingDivingCard } from './components/SnorkelingDivingCard';
import { SnorkelingDivingPage } from './components/SnorkelingDivingPage';

function resolveViewFromHash(
  hash: string
): 'home' | 'accommodations' | 'diving' | 'admin' {
  if (hash === '#admin') return 'admin';
  if (hash === '#akomodasi' || hash === '#accommodations') return 'accommodations';
  if (hash === '#snorkeling-diving' || hash === '#diving') return 'diving';
  return 'home';
}

export default function App() {
  const [language, setLanguage] = useState<Language>('id');
  const [currency, setCurrency] = useState<Currency>('IDR');
  const [view, setView] = useState<'home' | 'accommodations' | 'diving' | 'admin'>(() =>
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

  const t = TRANSLATIONS[language];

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

  // Homepage only shows a compact highlight (diverse sample), never the entire snorkeling & diving list
  const highlightedDiving = (() => {
    const all = catalog.diving;
    if (all.length === 0) return [];
    const maxHighlight = all.length > 3 ? 3 : Math.max(1, all.length - 1);
    const picked: typeof all = [];
    const preferredOrder: DiveType[] = ['snorkeling', 'fundive', 'course', 'liveaboard'];
    for (const type of preferredOrder) {
      if (picked.length >= maxHighlight) break;
      const match = all.find(
        (d) => (d.diveType || 'fundive') === type && !picked.some((p) => p.id === d.id)
      );
      if (match) picked.push(match);
    }
    for (const pkg of all) {
      if (picked.length >= maxHighlight) break;
      if (!picked.some((p) => p.id === pkg.id)) picked.push(pkg);
    }
    return picked;
  })();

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
    if (view === 'admin' || view === 'accommodations' || view === 'diving') {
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

  const openDiving = () => {
    window.location.hash = '#snorkeling-diving';
    setView('diving');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const goHome = () => {
    if (
      window.location.hash === '#admin' ||
      window.location.hash === '#akomodasi' ||
      window.location.hash === '#accommodations' ||
      window.location.hash === '#snorkeling-diving' ||
      window.location.hash === '#diving'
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
    if (sectionId === 'diving' || sectionId === 'snorkeling-diving') {
      openDiving();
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

  const viewAllDivingLabel =
    language === 'en'
      ? `View All Snorkeling & Diving (${catalog.diving.length})`
      : language === 'de'
        ? `Alle Schnorcheln & Tauchen (${catalog.diving.length})`
        : language === 'ja'
          ? `すべてを見る (${catalog.diving.length})`
          : `Lihat Semua Snorkeling & Diving (${catalog.diving.length})`;

  const divingHighlightSubtitle =
    language === 'en'
      ? 'A curated preview of snorkeling and dive packages. Open the full page to browse, filter, and compare every option.'
      : language === 'de'
        ? 'Eine kleine Auswahl an Schnorchel- und Tauchpaketen. Öffnen Sie die Gesamtseite für alle Optionen und Filter.'
        : language === 'ja'
          ? 'シュノーケリング＆ダイビングから一部をピックアップ。全件・検索・比較は専用ページでご覧いただけます。'
          : 'Cuplikan pilihan snorkeling & diving di Raja Ampat. Buka halaman lengkap untuk melihat semua paket, filter, dan detail.';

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
        onOpenDiving={openDiving}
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
      ) : view === 'diving' ? (
        <SnorkelingDivingPage
          packages={catalog.diving}
          language={language}
          currency={currency}
          onBackHome={goHome}
          onViewDetails={(pkg) =>
            setDetailSelection({ category: 'diving', item: pkg })
          }
          onBook={(pkgId) => openBooking('diving', pkgId)}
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

          {/* Section 3: Snorkeling & Diving Highlight (Full page lives at #snorkeling-diving) */}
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
                  {language === 'en'
                    ? 'Featured Snorkeling & Diving'
                    : language === 'de'
                      ? 'Ausgewähltes Schnorcheln & Tauchen'
                      : language === 'ja'
                        ? 'ピックアップ シュノーケル＆ダイビング'
                        : 'Highlight Snorkeling & Diving'}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#4a6572] sm:text-sm">
                  {divingHighlightSubtitle}
                </p>
              </div>

              {catalog.diving.length > 0 && (
                <button
                  type="button"
                  onClick={openDiving}
                  className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 self-start rounded-lg bg-[#0a7e8c] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0e4f7a] sm:self-end whitespace-nowrap"
                >
                  {viewAllDivingLabel}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {highlightedDiving.length === 0 ? (
              <p className="mt-5 text-sm text-[#4a6572]">{t.common.emptyState}</p>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {highlightedDiving.map((pkg) => (
                  <SnorkelingDivingCard
                    key={pkg.id}
                    item={pkg}
                    language={language}
                    currency={currency}
                    shareUrl={`${window.location.origin}${window.location.pathname}#snorkeling-diving`}
                    onViewDetails={(selected) =>
                      setDetailSelection({ category: 'diving', item: selected })
                    }
                    onBook={(pkgId) => openBooking('diving', pkgId)}
                  />
                ))}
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
