import { useEffect } from 'react';
import { ArrowRight, X } from 'lucide-react';
import type { Language, PopupPromo } from '../types';
import { TRANSLATIONS } from '../data/translations';
import { getLocalizedValue, isPromoActive } from '../utils/booking';
import { ResilientImage } from './ResilientImage';
import { ShareButton } from './ShareButton';

interface PromoPopupModalProps {
  open: boolean;
  promo: PopupPromo;
  language: Language;
  onClose: () => void;
  onClaim: (tripId: string) => void;
}

export function PromoPopupModal({
  open,
  promo,
  language,
  onClose,
  onClaim,
}: PromoPopupModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || !isPromoActive(promo)) return null;
  const t = TRANSLATIONS[language];
  const title = getLocalizedValue(promo.title, language);
  const subtitle = getLocalizedValue(promo.subtitle, language);
  const cta = getLocalizedValue(promo.ctaLabel, language);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#041b30]/70 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="promo-popup-title"
      onClick={onClose}
    >
      <div
        className="relative grid w-full max-w-md overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:max-w-lg sm:grid-cols-5 sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-36 sm:col-span-2 sm:h-full">
          <ResilientImage
            src={promo.imageUrl}
            alt={title}
            className="h-full w-full object-cover"
            fallbackLabel={title}
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#041b30]/60 via-transparent to-transparent sm:bg-gradient-to-r sm:from-transparent sm:to-[#041b30]/15"
            aria-hidden="true"
          />
        </div>

        <div className="relative flex flex-col justify-between p-4 sm:col-span-3 sm:p-5">
          <button
            type="button"
            onClick={onClose}
            aria-label={t.modal.close}
            className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full text-[#4a6572] transition-colors hover:bg-[#edf5f4] hover:text-[#062844]"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="pr-7">
            <p className="text-[11px] font-medium text-[#0a7e8c]">
              {t.modal.promoLabel}
              {promo.discountPercent > 0 ? ` · ${t.modal.discountOff} ${promo.discountPercent}%` : ''}
            </p>
            <h2
              id="promo-popup-title"
              className="mt-1 font-display text-lg font-semibold leading-snug text-[#062844] sm:text-xl"
            >
              {title}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#4a6572]">{subtitle}</p>
            <p className="mt-2.5 font-mono text-[11px] text-[#4a6572] tabular-nums">
              {t.modal.validUntil}: {promo.validUntil}
            </p>
          </div>

          <div className="mt-4 flex items-center gap-2">
            <ShareButton
              title={title}
              text={`${subtitle} (${promo.discountPercent}% off · ${t.modal.validUntil} ${promo.validUntil})`}
              language={language}
              variant="outline"
              className="py-2"
            />
            <button
              type="button"
              onClick={() => {
                onClose();
                onClaim(promo.tripId);
              }}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#14845b] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0f6b49] whitespace-nowrap"
            >
              {cta}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
