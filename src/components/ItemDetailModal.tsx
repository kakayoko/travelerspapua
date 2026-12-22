import { useEffect } from 'react';
import { Check, X } from 'lucide-react';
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#041b30]/70 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[86vh] w-full max-w-xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Compact Visual Header */}
        <div className="relative h-36 w-full shrink-0 sm:h-44">
          {isTrip && selection.item.routeStyle !== 'photo' ? (
            <ArchipelagoRouteSvg variant={selection.item.routeStyle} />
          ) : (
            <ResilientImage
              src={selection.item.imageUrl}
              alt={title}
              className="h-full w-full object-cover"
              fallbackLabel={title}
            />
          )}
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#041b30]/85 via-[#041b30]/28 to-transparent"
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

          <div className="absolute inset-x-0 bottom-0 p-4">
            <p className="text-[11px] font-medium text-[#b8ece3]">
              {isTrip && `${selection.item.location} · ${getLocalizedValue(selection.item.durationLabel, language)}`}
              {isHomestay && `${selection.item.island} · ${getLocalizedValue(selection.item.typeLabel, language)}`}
              {isDiving && `${selection.item.site} · ${selection.item.level}`}
            </p>
            <h2
              id="detail-modal-title"
              className="mt-0.5 font-display text-xl font-semibold leading-snug text-white sm:text-2xl"
            >
              {title}
            </h2>
          </div>
        </div>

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
              <div className="flex flex-wrap gap-5 border-y border-[#e4efed] py-3 text-xs">
                <div>
                  <span className="text-[11px] text-[#4a6572]">{t.card.capacity}</span>
                  <p className="font-semibold text-[#062844] tabular-nums">
                    {selection.item.capacity} guests
                  </p>
                </div>
                <div>
                  <span className="text-[11px] text-[#4a6572]">Island</span>
                  <p className="font-semibold text-[#062844]">{selection.item.island}</p>
                </div>
                {selection.item.mealsIncluded && (
                  <div>
                    <span className="text-[11px] text-[#4a6572]">Dining</span>
                    <p className="font-semibold text-[#14845b]">{t.card.mealsIncluded}</p>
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
              <div className="flex flex-wrap gap-5 border-y border-[#e4efed] py-3 text-xs">
                <div>
                  <span className="text-[11px] text-[#4a6572]">{t.card.dives}</span>
                  <p className="font-semibold text-[#062844] tabular-nums">
                    {selection.item.divesCount}x
                  </p>
                </div>
                <div>
                  <span className="text-[11px] text-[#4a6572]">{t.card.maxDepth}</span>
                  <p className="font-semibold text-[#062844] tabular-nums">
                    {selection.item.maxDepthMeters} m
                  </p>
                </div>
                <div>
                  <span className="text-[11px] text-[#4a6572]">Level</span>
                  <p className="font-semibold text-[#062844]">{selection.item.level}</p>
                </div>
                {selection.item.gearIncluded && (
                  <div>
                    <span className="text-[11px] text-[#4a6572]">Equipment</span>
                    <p className="font-semibold text-[#14845b]">{t.card.gearIncluded}</p>
                  </div>
                )}
              </div>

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
