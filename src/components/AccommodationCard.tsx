import { Images } from 'lucide-react';
import type { AccommodationType, Currency, Homestay, Language } from '../types';
import { TRANSLATIONS } from '../data/translations';
import { formatPrice, getLocalizedValue } from '../utils/booking';
import { ResilientImage } from './ResilientImage';
import { ShareButton } from './ShareButton';

export function getAccommodationTypeLabels(
  language: Language
): Record<'all' | AccommodationType, string> {
  if (language === 'en') {
    return { all: 'All', homestay: 'Homestay', resort: 'Resort', penginapan: 'Guesthouse' };
  }
  if (language === 'de') {
    return { all: 'Alle', homestay: 'Homestay', resort: 'Resort', penginapan: 'Gästehaus' };
  }
  if (language === 'ja') {
    return {
      all: 'すべて',
      homestay: 'ホームステイ',
      resort: 'リゾート',
      penginapan: 'ゲストハウス',
    };
  }
  return { all: 'Semua', homestay: 'Homestay', resort: 'Resort', penginapan: 'Penginapan' };
}

interface AccommodationCardProps {
  stay: Homestay;
  language: Language;
  currency: Currency;
  shareUrl?: string;
  onViewDetails: (stay: Homestay) => void;
  onBook: (stayId: string) => void;
}

export function AccommodationCard({
  stay,
  language,
  currency,
  shareUrl,
  onViewDetails,
  onBook,
}: AccommodationCardProps) {
  const t = TRANSLATIONS[language];
  const typeLabels = getAccommodationTypeLabels(language);
  const title = getLocalizedValue(stay.title, language);
  const summary = getLocalizedValue(stay.summary, language);
  const typeLabel = getLocalizedValue(stay.typeLabel, language);
  const subtype = stay.accommodationType || 'homestay';
  const photoCount = Math.max(stay.gallery?.length || 0, stay.imageUrl ? 1 : 0);
  const shownAmenities = stay.amenities.slice(0, 3);
  const remainingAmenities = Math.max(0, stay.amenities.length - shownAmenities.length);

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#d4e5e2] bg-[#f9fcfb] transition-shadow duration-200 hover:shadow-md">
      <button
        type="button"
        onClick={() => onViewDetails(stay)}
        className="relative h-28 w-full overflow-hidden text-left sm:h-32"
      >
        <ResilientImage
          src={stay.imageUrl}
          alt={title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          fallbackLabel={title}
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-1.5 p-2">
          <span className="rounded-md bg-[#062844]/85 px-1.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
            {typeLabels[subtype]}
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
          <p className="truncate text-[10px] font-medium text-[#14845b]">
            {stay.island} · {typeLabel}
          </p>
          <h3 className="mt-0.5 line-clamp-2 font-display text-[15px] font-semibold leading-snug text-[#062844]">
            {title}
          </h3>
          <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#4a6572]">
            {summary}
          </p>

          <div className="mt-2 space-y-0.5 text-[10px] text-[#365160]">
            <p className="truncate font-medium">
              {t.card.capacity}: {stay.capacity}
              {stay.mealsIncluded ? ` · ${t.card.mealsIncluded}` : ''}
            </p>
            {(stay.checkInOut || stay.distanceNote) && (
              <p className="truncate text-[#4a6572]">
                {[stay.checkInOut, stay.distanceNote].filter(Boolean).join(' · ')}
              </p>
            )}
          </div>

          {shownAmenities.length > 0 && (
            <ul className="mt-2 space-y-0.5 border-t border-[#e6f0ee] pt-2 text-[10px] leading-snug text-[#365160]">
              {shownAmenities.map((am, idx) => (
                <li key={`${am}-${idx}`} className="truncate">
                  • {am}
                </li>
              ))}
              {remainingAmenities > 0 && (
                <li className="font-semibold text-[#0a7e8c]">
                  +{remainingAmenities}{' '}
                  {language === 'en'
                    ? 'more facilities'
                    : language === 'de'
                      ? 'weitere'
                      : language === 'ja'
                        ? '件の設備'
                        : 'fasilitas lainnya'}
                </li>
              )}
            </ul>
          )}
        </div>

        <div className="mt-2.5 border-t border-[#e1eeec] pt-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-mono text-sm font-semibold text-[#062844] tabular-nums">
              {formatPrice(stay.pricePerNightIdr, currency)}
            </p>
            <p className="text-[10px] text-[#4a6572]">{t.card.perNightGuest}</p>
          </div>
          <div className="mt-2 flex items-center gap-1.5">
            <ShareButton
              title={title}
              text={`${stay.island} · ${formatPrice(stay.pricePerNightIdr, currency)}`}
              url={shareUrl || `${window.location.origin}${window.location.pathname}#akomodasi`}
              language={language}
              variant="icon"
              className="h-7 w-7"
            />
            <button
              type="button"
              onClick={() => onViewDetails(stay)}
              className="h-7 flex-1 rounded-lg border border-[#c3d9d5] bg-white px-2 text-[11px] font-semibold text-[#062844] transition-colors hover:bg-[#edf5f4] whitespace-nowrap"
            >
              {t.card.viewDetails}
            </button>
            <button
              type="button"
              onClick={() => onBook(stay.id)}
              className="h-7 flex-1 rounded-lg bg-[#062844] px-2.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#0a3673] whitespace-nowrap"
            >
              {t.card.bookThis}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
