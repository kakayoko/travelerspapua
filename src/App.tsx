/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, Compass, ShieldCheck, Users } from 'lucide-react';
import type {
  CatalogData,
  Currency,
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

export default function App() {
  const [language, setLanguage] = useState<Language>('id');
  const [currency, setCurrency] = useState<Currency>('IDR');
  const [view, setView] = useState<'home' | 'admin'>(() =>
    window.location.hash === '#admin' ? 'admin' : 'home'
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
      setView(window.location.hash === '#admin' ? 'admin' : 'home');
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Ensure Admin view always starts at the top so the card clears the sticky header
  useEffect(() => {
    if (view === 'admin') {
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

  const goHome = () => {
    if (window.location.hash === '#admin') {
      history.replaceState(null, '', window.location.pathname);
    }
    setView('home');
  };

  const navigateSection = (sectionId: string) => {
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

  return (
    <div className="flex min-h-screen flex-col bg-[#f6faf9] text-[#173142]">
      <Header
        language={language}
        currency={currency}
        onLanguageChange={setLanguage}
        onCurrencyChange={setCurrency}
        onOpenBooking={() => openBooking('trip')}
        onOpenAdmin={openAdmin}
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

          {/* Section 1: Trip Packages (Compact Equal 3-Column Grid + Inline Promo Strip) */}
          <section
            id="trips"
            className="mx-auto max-w-7xl scroll-mt-16 px-4 py-9 sm:px-6 sm:py-12 lg:px-8"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-xl">
                <p className="text-xs font-semibold tracking-wide text-[#0a7e8c]">
                  {t.sections.tripsEyebrow}
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-[#062844] sm:text-3xl">
                  {t.sections.tripsTitle}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4a6572]">
                  {t.sections.tripsSubtitle}
                </p>
              </div>
            </div>

            {promoActive && (() => {
              const promoTitle = getLocalizedValue(catalog.promo.title, language);
              const promoSubtitle = getLocalizedValue(catalog.promo.subtitle, language);
              const promoCta = getLocalizedValue(catalog.promo.ctaLabel, language);

              return (
                <div className="mt-5 flex flex-col gap-3 rounded-xl border border-[#b7ded4] bg-[#edf7f4] p-3 sm:flex-row sm:items-center sm:justify-between sm:p-3.5">
                  <button
                    type="button"
                    onClick={() => setPromoOpen(true)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-[#062844]">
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
                      url={`${window.location.origin}${window.location.pathname}#trips`}
                      language={language}
                      variant="outline"
                      className="h-9 flex-1 sm:flex-initial"
                    />
                    <button
                      type="button"
                      onClick={() => openBooking('trip', catalog.promo.tripId, true)}
                      className="inline-flex h-9 flex-1 items-center justify-center rounded-lg bg-[#14845b] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0f6b49] whitespace-nowrap shrink-0 sm:flex-initial"
                    >
                      {promoCta}
                    </button>
                  </div>
                </div>
              );
            })()}

            {catalog.trips.length === 0 ? (
              <p className="mt-6 text-sm text-[#4a6572]">{t.common.emptyState}</p>
            ) : (
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {catalog.trips.map((trip) => {
                  const title = getLocalizedValue(trip.title, language);
                  const summary = getLocalizedValue(trip.summary, language);
                  const duration = getLocalizedValue(trip.durationLabel, language);

                  return (
                    <article
                      key={trip.id}
                      className="group flex flex-col overflow-hidden rounded-xl border border-[#d4e5e2] bg-white transition-shadow duration-200 hover:shadow-md"
                    >
                      <div className="relative h-40 w-full overflow-hidden">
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

                      <div className="flex flex-1 flex-col justify-between p-4">
                        <div>
                          <p className="text-[11px] font-medium text-[#0a7e8c]">
                            {trip.featured ? `${t.card.featured} · ` : ''}
                            {trip.location} · {duration}
                          </p>
                          <h3 className="mt-1 font-display text-base font-semibold leading-snug text-[#062844] sm:text-lg">
                            {title}
                          </h3>
                          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#4a6572]">
                            {summary}
                          </p>
                          <p className="mt-2 text-[11px] text-[#4a6572]">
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

                        <div className="mt-3.5 border-t border-[#e8f1ef] pt-3">
                          <div className="flex items-baseline justify-between gap-2">
                            <p className="font-mono text-base font-semibold text-[#062844] tabular-nums">
                              {formatPrice(trip.priceIdr, currency)}
                            </p>
                            <p className="text-[11px] text-[#4a6572]">{t.card.perPerson}</p>
                          </div>

                          <div className="mt-2.5 flex items-center gap-1.5">
                            <ShareButton
                              title={title}
                              text={`${trip.location} · ${duration} · ${formatPrice(trip.priceIdr, currency)}`}
                              url={`${window.location.origin}${window.location.pathname}#trips`}
                              language={language}
                              variant="icon"
                              className="h-8 w-8"
                            />
                            <button
                              type="button"
                              onClick={() => setDetailSelection({ category: 'trip', item: trip })}
                              className="h-8 flex-1 rounded-lg border border-[#c3d9d5] bg-white px-2.5 text-xs font-semibold text-[#062844] transition-colors hover:bg-[#edf5f4] whitespace-nowrap"
                            >
                              {t.card.viewDetails}
                            </button>
                            <button
                              type="button"
                              onClick={() => openBooking('trip', trip.id)}
                              className="h-8 flex-1 rounded-lg bg-[#14845b] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#0f6b49] whitespace-nowrap"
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

          {/* Section 2: Homestays (Compact 2-Column Photo Grid) */}
          <section
            id="homestays"
            className="scroll-mt-16 border-y border-[#d4e5e2] bg-white py-9 sm:py-12"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="max-w-xl">
                <p className="text-xs font-semibold tracking-wide text-[#14845b]">
                  {t.sections.homestaysEyebrow}
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-[#062844] sm:text-3xl">
                  {t.sections.homestaysTitle}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4a6572]">
                  {t.sections.homestaysSubtitle}
                </p>
              </div>

              {catalog.homestays.length === 0 ? (
                <p className="mt-6 text-sm text-[#4a6572]">{t.common.emptyState}</p>
              ) : (
                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  {catalog.homestays.map((stay) => {
                    const title = getLocalizedValue(stay.title, language);
                    const summary = getLocalizedValue(stay.summary, language);
                    const typeLabel = getLocalizedValue(stay.typeLabel, language);

                    return (
                      <article
                        key={stay.id}
                        className="group flex flex-col overflow-hidden rounded-xl border border-[#d4e5e2] bg-[#f9fcfb] transition-shadow duration-200 hover:shadow-md sm:flex-row"
                      >
                        <div className="h-40 w-full shrink-0 overflow-hidden sm:h-auto sm:w-44 md:w-48">
                          <ResilientImage
                            src={stay.imageUrl}
                            alt={title}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                            fallbackLabel={title}
                          />
                        </div>

                        <div className="flex flex-1 flex-col justify-between p-4">
                          <div>
                            <p className="text-[11px] font-medium text-[#14845b]">
                              {stay.island} · {typeLabel}
                              {stay.mealsIncluded ? ` · ${t.card.mealsIncluded}` : ''}
                            </p>
                            <h3 className="mt-1 font-display text-lg font-semibold leading-snug text-[#062844]">
                              {title}
                            </h3>
                            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#4a6572]">
                              {summary}
                            </p>
                            <p className="mt-2 text-[11px] text-[#4a6572]">
                              {t.card.capacity}: {stay.capacity}
                              {stay.amenities[0] ? ` · ${stay.amenities[0]}` : ''}
                            </p>
                          </div>

                          <div className="mt-3.5 border-t border-[#e1eeec] pt-3">
                            <div className="flex items-baseline justify-between gap-2">
                              <p className="font-mono text-base font-semibold text-[#062844] tabular-nums">
                                {formatPrice(stay.pricePerNightIdr, currency)}
                              </p>
                              <p className="text-[11px] text-[#4a6572]">{t.card.perNightGuest}</p>
                            </div>
                            <div className="mt-2.5 flex items-center gap-1.5">
                              <ShareButton
                                title={title}
                                text={`${stay.island} · ${formatPrice(stay.pricePerNightIdr, currency)}`}
                                url={`${window.location.origin}${window.location.pathname}#homestays`}
                                language={language}
                                variant="icon"
                                className="h-8 w-8"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setDetailSelection({ category: 'homestay', item: stay })
                                }
                                className="h-8 flex-1 rounded-lg border border-[#c3d9d5] bg-white px-2.5 text-xs font-semibold text-[#062844] transition-colors hover:bg-[#edf5f4] whitespace-nowrap"
                              >
                                {t.card.viewDetails}
                              </button>
                              <button
                                type="button"
                                onClick={() => openBooking('homestay', stay.id)}
                                className="h-8 flex-1 rounded-lg bg-[#062844] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#0a3673] whitespace-nowrap"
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
            </div>
          </section>

          {/* Section 3: Diving Packages (Compact Horizontal Cards on Desktop) */}
          <section
            id="diving"
            className="mx-auto max-w-7xl scroll-mt-16 px-4 py-9 sm:px-6 sm:py-12 lg:px-8"
          >
            <div className="max-w-xl">
              <p className="text-xs font-semibold tracking-wide text-[#0a7e8c]">
                {t.sections.divingEyebrow}
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-[#062844] sm:text-3xl">
                {t.sections.divingTitle}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4a6572]">
                {t.sections.divingSubtitle}
              </p>
            </div>

            {catalog.diving.length === 0 ? (
              <p className="mt-6 text-sm text-[#4a6572]">{t.common.emptyState}</p>
            ) : (
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {catalog.diving.map((dive) => {
                  const title = getLocalizedValue(dive.title, language);
                  const summary = getLocalizedValue(dive.summary, language);

                  return (
                    <article
                      key={dive.id}
                      className="group flex flex-col overflow-hidden rounded-xl border border-[#d4e5e2] bg-white transition-shadow duration-200 hover:shadow-md sm:flex-row"
                    >
                      <div className="h-40 w-full shrink-0 overflow-hidden sm:h-auto sm:w-44 md:w-48">
                        <ResilientImage
                          src={dive.imageUrl}
                          alt={title}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          fallbackLabel={title}
                        />
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-4">
                        <div>
                          <p className="text-[11px] font-medium text-[#0a7e8c]">
                            {dive.site} · {dive.divesCount} {t.card.dives} · {dive.maxDepthMeters}m
                          </p>
                          <h3 className="mt-1 font-display text-lg font-semibold leading-snug text-[#062844]">
                            {title}
                          </h3>
                          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#4a6572]">
                            {summary}
                          </p>
                          <p className="mt-2 text-[11px] text-[#4a6572]">
                            {dive.level}
                            {dive.gearIncluded ? ` · ${t.card.gearIncluded}` : ''}
                          </p>
                        </div>

                        <div className="mt-3.5 border-t border-[#e8f1ef] pt-3">
                          <div className="flex items-baseline justify-between gap-2">
                            <p className="font-mono text-base font-semibold text-[#062844] tabular-nums">
                              {formatPrice(dive.priceIdr, currency)}
                            </p>
                            <p className="text-[11px] text-[#4a6572]">{t.card.perPerson}</p>
                          </div>
                          <div className="mt-2.5 flex items-center gap-1.5">
                            <ShareButton
                              title={title}
                              text={`${dive.site} · ${dive.divesCount} ${t.card.dives} · ${formatPrice(dive.priceIdr, currency)}`}
                              url={`${window.location.origin}${window.location.pathname}#diving`}
                              language={language}
                              variant="icon"
                              className="h-8 w-8"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setDetailSelection({ category: 'diving', item: dive })
                              }
                              className="h-8 flex-1 rounded-lg border border-[#c3d9d5] bg-white px-2.5 text-xs font-semibold text-[#062844] transition-colors hover:bg-[#edf5f4] whitespace-nowrap"
                            >
                              {t.card.viewDetails}
                            </button>
                            <button
                              type="button"
                              onClick={() => openBooking('diving', dive.id)}
                              className="h-8 flex-1 rounded-lg bg-[#0a7e8c] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#0e4f7a] whitespace-nowrap"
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
