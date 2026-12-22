import { Images } from 'lucide-react';
import type { Currency, DiveType, DivingPackage, Language } from '../types';
import { TRANSLATIONS } from '../data/translations';
import { formatPrice, getLocalizedValue } from '../utils/booking';
import { ResilientImage } from './ResilientImage';
import { ShareButton } from './ShareButton';

export function getDiveTypeLabels(
  language: Language
): Record<'all' | DiveType, string> {
  if (language === 'en') {
    return {
      all: 'All',
      snorkeling: 'Snorkeling',
      fundive: 'Fun Dive',
      course: 'Course',
      liveaboard: 'Liveaboard',
    };
  }
  if (language === 'de') {
    return {
      all: 'Alle',
      snorkeling: 'Schnorcheln',
      fundive: 'Fun Dive',
      course: 'Kurs',
      liveaboard: 'Safari / Liveaboard',
    };
  }
  if (language === 'ja') {
    return {
      all: 'すべて',
      snorkeling: 'シュノーケリング',
      fundive: 'ファンダイブ',
      course: '講習',
      liveaboard: 'サファリ',
    };
  }
  return {
    all: 'Semua',
    snorkeling: 'Snorkeling',
    fundive: 'Fun Dive',
    course: 'Kursus',
    liveaboard: 'Liveaboard',
  };
}

interface SnorkelingDivingCardProps {
  item: DivingPackage;
  language: Language;
  currency: Currency;
  shareUrl?: string;
  onViewDetails: (item: DivingPackage) => void;
  onBook: (itemId: string) => void;
}

export function SnorkelingDivingCard({
  item,
  language,
  currency,
  shareUrl,
  onViewDetails,
  onBook,
}: SnorkelingDivingCardProps) {
  const t = TRANSLATIONS[language];
  const typeLabels = getDiveTypeLabels(language);
  const title = getLocalizedValue(item.title, language);
  const summary = getLocalizedValue(item.summary, language);
  const subtype = item.diveType || 'fundive';
  const isSnorkeling = subtype === 'snorkeling';
  const duration = item.durationLabel ? getLocalizedValue(item.durationLabel, language) : '';
  const photoCount = Math.max(item.gallery?.length || 0, item.imageUrl ? 1 : 0);
  const previewItems = item.highlights.slice(0, 3);
  const remainingItems = Math.max(0, item.highlights.length - previewItems.length);

  const countLabel = isSnorkeling
    ? language === 'en'
      ? 'Spots'
      : language === 'de'
        ? 'Spots'
        : language === 'ja'
          ? 'スポット'
          : 'Spot'
    : t.card.dives;

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#d4e5e2] bg-white transition-shadow duration-200 hover:shadow-md">
      <button
        type="button"
        onClick={() => onViewDetails(item)}
        className="relative h-28 w-full overflow-hidden text-left sm:h-32"
      >
        <ResilientImage
          src={item.imageUrl}
          alt={title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          fallbackLabel={title}
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-1.5 p-2">
          <span
            className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs ${
              isSnorkeling ? 'bg-[#14845b]/90' : 'bg-[#0a7e8c]/90'
            }`}
          >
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
          <p className="truncate text-[10px] font-medium text-[#0a7e8c]">
            {item.site}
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
              {item.divesCount} {countLabel}
              {!isSnorkeling ? ` · ${item.maxDepthMeters}m` : ''} · {item.level}
            </p>
            {item.gearIncluded && (
              <p className="truncate font-medium text-[#14845b]">{t.card.gearIncluded}</p>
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
              {formatPrice(item.priceIdr, currency)}
            </p>
            <p className="text-[10px] text-[#4a6572]">{t.card.perPerson}</p>
          </div>
          <div className="mt-2 flex items-center gap-1.5">
            <ShareButton
              title={title}
              text={`${item.site} · ${item.divesCount} ${countLabel} · ${formatPrice(item.priceIdr, currency)}`}
              url={shareUrl || `${window.location.origin}${window.location.pathname}#snorkeling-diving`}
              language={language}
              variant="icon"
              className="h-7 w-7"
            />
            <button
              type="button"
              onClick={() => onViewDetails(item)}
              className="h-7 flex-1 rounded-lg border border-[#c3d9d5] bg-white px-2 text-[11px] font-semibold text-[#062844] transition-colors hover:bg-[#edf5f4] whitespace-nowrap"
            >
              {t.card.viewDetails}
            </button>
            <button
              type="button"
              onClick={() => onBook(item.id)}
              className="h-7 flex-1 rounded-lg bg-[#0a7e8c] px-2.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#0e4f7a] whitespace-nowrap"
            >
              {t.card.bookThis}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
