import { useEffect, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, X } from 'lucide-react';
import type {
  Currency,
  DivingPackage,
  Homestay,
  ItemCategory,
  Language,
  TripPackage,
} from '../types';
import { TRANSLATIONS } from '../data/translations';
import { formatPrice, getLocalizedValue } from '../utils/booking';
import { ResilientImage } from './ResilientImage';
import { ArchipelagoRouteSvg } from './ArchipelagoRouteSvg';
import { ShareButton } from './ShareButton';

export type DetailSelection =
  | { category: 'trip'; item: TripPackage }
  | { category: 'homestay'; item: Homestay }
  | { category: 'diving'; item: DivingPackage };

interface ItemDetailModalProps {
  selection: DetailSelection | null;
  language: Language;
  currency: Currency;
  onClose: () => void;
  onBook: (category: ItemCategory, itemId: string) => void;
}

export function ItemDetailModal({
  selection,
  language,
  currency,
  onClose,
  onBook,
}: ItemDetailModalProps) {
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  useEffect(() => {
    setActiveImageIdx(0);
  }, [selection]);

  useEffect(() => {
    if (!selection) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [selection, onClose]);

  if (!selection) return null;
  const t = TRANSLATIONS[language];

  const isTrip = selection.category === 'trip';
  const isHomestay = selection.category === 'homestay';
  const isDiving = selection.category === 'diving';

  const title = getLocalizedValue(selection.item.title, language);
  const summary = getLocalizedValue(selection.item.summary, language);
  const priceIdr =
    selection.category === 'homestay'
      ? selection.item.pricePerNightIdr
      : selection.item.priceIdr;

  const priceSuffix =
    selection.category === 'homestay' ? t.card.perNightGuest : t.card.perPerson;

  const rawGallery =
    !isTrip && selection.item.gallery && selection.item.gallery.length > 0
      ? selection.item.gallery
      : selection.item.imageUrl
        ? [selection.item.imageUrl]
        : [];
  const gallery = Array.from(
    new Set(
      [selection.item.imageUrl, ...rawGallery].filter(
        (u): u is string => Boolean(u && u.trim())
      )
    )
  );
  const safeIdx = gallery.length > 0 ? Math.min(activeImageIdx, gallery.length - 1) : 0;
  const currentImage = gallery[safeIdx] || selection.item.imageUrl;

  const accommodationSubtypeLabel = isHomestay
    ? (() => {
        const sub = selection.item.accommodationType || 'homestay';
        if (language === 'en') {
          return sub === 'resort' ? 'Resort' : sub === 'penginapan' ? 'Guesthouse' : 'Homestay';
        }
        if (language === 'de') {
          return sub === 'resort' ? 'Resort' : sub === 'penginapan' ? 'Gästehaus' : 'Homestay';
        }
        if (language === 'ja') {
          return sub === 'resort' ? 'リゾート' : sub === 'penginapan' ? 'ゲストハウス' : 'ホームステイ';
        }
        return sub === 'resort' ? 'Resort' : sub === 'penginapan' ? 'Penginapan' : 'Homestay';
      })()
    : '';

  const diveSubtypeLabel = isDiving
    ? (() => {
        const sub = selection.item.diveType || 'fundive';
        if (sub === 'snorkeling') {
          if (language === 'de') return 'Schnorcheln';
          if (language === 'ja') return 'シュノーケリング';
          return 'Snorkeling';
        }
        if (language === 'en') {
          return sub === 'course' ? 'Course' : sub === 'liveaboard' ? 'Liveaboard' : 'Fun Dive';
        }
        if (language === 'de') {
          return sub === 'course' ? 'Kurs' : sub === 'liveaboard' ? 'Safari / Liveaboard' : 'Fun Dive';
        }
        if (language === 'ja') {
          return sub === 'course' ? '講習コース' : sub === 'liveaboard' ? 'サファリ' : 'ファンダイブ';
        }
        return sub === 'course' ? 'Kursus' : sub === 'liveaboard' ? 'Liveaboard / Safari' : 'Fun Dive';
      })()
    : '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#041b30]/70 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Visual Header with Optional Multi-Photo Controls */}
        <div className="relative h-44 w-full shrink-0 bg-[#062844] sm:h-56">
          {isTrip && selection.item.routeStyle !== 'photo' ? (
            <ArchipelagoRouteSvg variant={selection.item.routeStyle} />
          ) : (
            <ResilientImage
              src={currentImage}
              alt={`${title} (${safeIdx + 1})`}
              className="h-full w-full object-cover"
              fallbackLabel={title}
            />
          )}
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#041b30]/85 via-[#041b30]/20 to-transparent"
            aria-hidden="true"
          />

          <button
            type="button"
            onClick={onClose}
            aria-label={t.modal.close}
            className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#062844] shadow-sm transition-colors hover:bg-white"
          >
            <X className="h-4 w-4" />
          </button>

          {!isTrip && gallery.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous photo"
                onClick={() =>
                  setActiveImageIdx((prev) => (prev - 1 + gallery.length) % gallery.length)
                }
                className="absolute left-3 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-xs transition-colors hover:bg-black/75"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={() => setActiveImageIdx((prev) => (prev + 1) % gallery.length)}
                className="absolute right-3 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-xs transition-colors hover:bg-black/75"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <span className="absolute left-3 top-3 rounded-md bg-black/60 px-2 py-0.5 font-mono text-[10px] font-medium text-white tabular-nums backdrop-blur-xs">
                {safeIdx + 1} / {gallery.length}
              </span>
            </>
          )}

          <div className="absolute inset-x-0 bottom-0 p-4">
            <p className="text-[11px] font-medium text-[#b8ece3]">
              {isTrip && `${selection.item.location} · ${getLocalizedValue(selection.item.durationLabel, language)}`}
              {isHomestay && `${accommodationSubtypeLabel} · ${selection.item.island} · ${getLocalizedValue(selection.item.typeLabel, language)}`}
              {isDiving && `${diveSubtypeLabel} · ${selection.item.site} · ${selection.item.level}`}
            </p>
            <h2
              id="detail-modal-title"
              className="mt-0.5 font-display text-xl font-semibold leading-snug text-white sm:text-2xl"
            >
              {title}
            </h2>
          </div>
        </div>

        {/* Thumbnail Strip */}
        {!isTrip && gallery.length > 1 && (
          <div className="flex shrink-0 gap-2 overflow-x-auto border-b border-[#e4efed] bg-[#f6faf9] px-4 py-2.5 sm:px-5">
            {gallery.map((imgUrl, idx) => (
              <button
                key={`${imgUrl}-${idx}`}
                type="button"
                onClick={() => setActiveImageIdx(idx)}
                className={`relative h-12 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                  idx === safeIdx
                    ? 'border-[#0a7e8c] ring-1 ring-[#0a7e8c]/30'
                    : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <ResilientImage
                  src={imgUrl}
                  alt={`${title} ${idx + 1}`}
                  className="h-full w-full object-cover"
                  fallbackLabel={`${idx + 1}`}
                />
              </button>
            ))}
          </div>
        )}

        {/* Scrollable Compact Details */}
        <div className="overflow-y-auto p-4 sm:p-5">
          <p className="text-xs leading-relaxed text-[#365160] sm:text-sm">{summary}</p>

          {isTrip && (
            <div className="mt-4 space-y-4">
              {selection.item.highlights.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-[#062844]">{t.modal.highlights}</h3>
                  <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                    {selection.item.highlights.map((hl, idx) => (
                      <li key={`${hl}-${idx}`} className="flex items-start gap-1.5 text-xs text-[#365160]">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#14845b]" aria-hidden="true" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {selection.item.itinerary.length > 0 && (
                <div className="border-t border-[#e4efed] pt-3.5">
                  <h3 className="text-xs font-semibold text-[#062844]">{t.modal.itinerary}</h3>
                  <ol className="mt-2.5 space-y-2.5">
                    {selection.item.itinerary.map((step) => (
                      <li key={step.day} className="flex gap-3">
                        <span className="w-14 shrink-0 whitespace-nowrap pt-0.5 font-mono text-[11px] font-medium text-[#0a7e8c] tabular-nums">
                          {language === 'ja'
                            ? `${step.day}${t.modal.dayPrefix}`
                            : `${t.modal.dayPrefix} ${String(step.day).padStart(2, '0')}`}
                        </span>
                        <div>
                          <p className="text-xs font-semibold text-[#062844]">
                            {getLocalizedValue(step.title, language)}
                          </p>
                          <p className="mt-0.5 text-xs leading-relaxed text-[#4a6572]">
                            {getLocalizedValue(step.description, language)}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              <div className="grid gap-3 border-t border-[#e4efed] pt-3.5 sm:grid-cols-2">
                <div>
                  <h3 className="text-xs font-semibold text-[#062844]">{t.modal.includes}</h3>
                  <ul className="mt-1.5 space-y-1 text-xs text-[#365160]">
                    {selection.item.includes.map((inc, idx) => (
                      <li key={`${inc}-${idx}`}>· {inc}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-[#062844]">{t.modal.excludes}</h3>
                  <ul className="mt-1.5 space-y-1 text-xs text-[#4a6572]">
                    {selection.item.excludes.map((exc, idx) => (
                      <li key={`${exc}-${idx}`}>· {exc}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {isHomestay && (
            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3 border-y border-[#e4efed] py-3 text-xs sm:grid-cols-3">
                <div>
                  <span className="text-[11px] text-[#4a6572]">
                    {language === 'en' ? 'Category' : language === 'de' ? 'Kategorie' : language === 'ja' ? '種別' : 'Kategori'}
                  </span>
                  <p className="font-semibold text-[#062844]">{accommodationSubtypeLabel}</p>
                </div>
                <div>
                  <span className="text-[11px] text-[#4a6572]">{t.card.capacity}</span>
                  <p className="font-semibold text-[#062844] tabular-nums">
                    {selection.item.capacity}{' '}
                    {language === 'en' ? 'guests' : language === 'de' ? 'Gäste' : language === 'ja' ? '名' : 'tamu'}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] text-[#4a6572]">
                    {language === 'en' ? 'Island / Area' : language === 'de' ? 'Insel' : language === 'ja' ? 'エリア' : 'Pulau / Area'}
                  </span>
                  <p className="font-semibold text-[#062844]">{selection.item.island}</p>
                </div>
                <div>
                  <span className="text-[11px] text-[#4a6572]">
                    {language === 'en' ? 'Meals' : language === 'de' ? 'Verpflegung' : language === 'ja' ? '食事' : 'Konsumsi'}
                  </span>
                  <p className={`font-semibold ${selection.item.mealsIncluded ? 'text-[#14845b]' : 'text-[#4a6572]'}`}>
                    {selection.item.mealsIncluded
                      ? t.card.mealsIncluded
                      : language === 'en'
                        ? 'Not included'
                        : language === 'de'
                          ? 'Nicht inkl.'
                          : language === 'ja'
                            ? '別料金'
                            : 'Belum termasuk'}
                  </p>
                </div>
                {selection.item.checkInOut && (
                  <div>
                    <span className="text-[11px] text-[#4a6572]">Check-in / Out</span>
                    <p className="font-semibold text-[#062844]">{selection.item.checkInOut}</p>
                  </div>
                )}
                {selection.item.distanceNote && (
                  <div>
                    <span className="text-[11px] text-[#4a6572]">
                      {language === 'en' ? 'Access' : language === 'de' ? 'Zugang' : language === 'ja' ? 'アクセス' : 'Akses'}
                    </span>
                    <p className="font-semibold text-[#062844]">{selection.item.distanceNote}</p>
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-xs font-semibold text-[#062844]">{t.modal.amenities}</h3>
                <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                  {selection.item.amenities.map((am, idx) => (
                    <li key={`${am}-${idx}`} className="flex items-start gap-1.5 text-xs text-[#365160]">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#14845b]" aria-hidden="true" />
                      <span>{am}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {isDiving && (
            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3 border-y border-[#e4efed] py-3 text-xs sm:grid-cols-3">
                <div>
                  <span className="text-[11px] text-[#4a6572]">
                    {language === 'en' ? 'Type' : language === 'de' ? 'Typ' : language === 'ja' ? '種別' : 'Jenis Paket'}
                  </span>
                  <p className="font-semibold text-[#062844]">{diveSubtypeLabel}</p>
                </div>
                <div>
                  <span className="text-[11px] text-[#4a6572]">
                    {selection.item.diveType === 'snorkeling'
                      ? language === 'en' || language === 'de'
                        ? 'Spots'
                        : language === 'ja'
                          ? 'スポット'
                          : 'Spot'
                      : t.card.dives}
                  </span>
                  <p className="font-semibold text-[#062844] tabular-nums">
                    {selection.item.diveType === 'snorkeling'
                      ? `${selection.item.divesCount} ${
                          language === 'ja' ? '箇所' : language === 'en' || language === 'de' ? 'Spots' : 'Spot'
                        }`
                      : `${selection.item.divesCount}x`}
                  </p>
                </div>
                {selection.item.diveType !== 'snorkeling' && (
                  <div>
                    <span className="text-[11px] text-[#4a6572]">{t.card.maxDepth}</span>
                    <p className="font-semibold text-[#062844] tabular-nums">
                      {selection.item.maxDepthMeters} m
                    </p>
                  </div>
                )}
                <div>
                  <span className="text-[11px] text-[#4a6572]">Level</span>
                  <p className="font-semibold text-[#062844]">{selection.item.level}</p>
                </div>
                {selection.item.durationLabel && getLocalizedValue(selection.item.durationLabel, language) && (
                  <div>
                    <span className="text-[11px] text-[#4a6572]">
                      {language === 'en' ? 'Duration' : language === 'de' ? 'Dauer' : language === 'ja' ? '日数' : 'Durasi'}
                    </span>
                    <p className="font-semibold text-[#062844]">
                      {getLocalizedValue(selection.item.durationLabel, language)}
                    </p>
                  </div>
                )}
                <div>
                  <span className="text-[11px] text-[#4a6572]">
                    {language === 'en' ? 'Equipment' : language === 'de' ? 'Ausrüstung' : language === 'ja' ? '機材' : 'Peralatan'}
                  </span>
                  <p className={`font-semibold ${selection.item.gearIncluded ? 'text-[#14845b]' : 'text-[#4a6572]'}`}>
                    {selection.item.gearIncluded
                      ? t.card.gearIncluded
                      : language === 'en'
                        ? 'Rent separately'
                        : language === 'de'
                          ? 'Separat mietbar'
                          : language === 'ja'
                            ? '別レンタル'
                            : 'Sewa terpisah'}
                  </p>
                </div>
              </div>

              {selection.item.highlights.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-[#062844]">{t.modal.highlights}</h3>
                  <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                    {selection.item.highlights.map((hl, idx) => (
                      <li key={`${hl}-${idx}`} className="flex items-start gap-1.5 text-xs text-[#365160]">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0a7e8c]" aria-hidden="true" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {selection.item.includes && selection.item.includes.length > 0 && (
                <div className="border-t border-[#e4efed] pt-3.5">
                  <h3 className="text-xs font-semibold text-[#062844]">{t.modal.includes}</h3>
                  <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                    {selection.item.includes.map((inc, idx) => (
                      <li key={`${inc}-${idx}`} className="flex items-start gap-1.5 text-xs text-[#365160]">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#14845b]" aria-hidden="true" />
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Compact Sticky Modal Footer CTA with Share + Booking */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-t border-[#d4e5e2] bg-[#f6faf9] px-4 py-3 sm:px-5">
          <div>
            <p className="font-mono text-base font-semibold text-[#062844] tabular-nums">
              {formatPrice(priceIdr, currency)}
            </p>
            <p className="text-[11px] text-[#4a6572]">{priceSuffix}</p>
          </div>
          <div className="flex items-center gap-2">
            <ShareButton
              title={title}
              text={`${summary} (${formatPrice(priceIdr, currency)} ${priceSuffix})`}
              language={language}
              variant="icon"
            />
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#c3d9d5] bg-white px-3 py-2 text-xs font-medium text-[#365160] transition-colors hover:bg-[#edf5f4] whitespace-nowrap"
            >
              {t.modal.close}
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onBook(selection.category, selection.item.id);
              }}
              className="rounded-lg bg-[#14845b] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0f6b49] whitespace-nowrap"
            >
              {t.modal.bookExperience}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
