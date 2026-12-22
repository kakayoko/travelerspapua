import { ArrowRight } from 'lucide-react';
import type { Currency, Language, PopupPromo } from '../types';
import { TRANSLATIONS } from '../data/translations';
import { ResilientImage } from './ResilientImage';
import { LocaleDropdowns } from './LocaleDropdowns';
import { isPromoActive } from '../utils/booking';

const HERO_IMAGE = '/src/assets/images/hero_raja_ampat_wayag_1797865956252.jpg';

interface HeroSectionProps {
  language: Language;
  currency: Currency;
  promo: PopupPromo;
  onLanguageChange: (lang: Language) => void;
  onCurrencyChange: (cur: Currency) => void;
  onOpenBooking: () => void;
  onOpenPromo: () => void;
}

export function HeroSection({
  language,
  currency,
  promo,
  onLanguageChange,
  onCurrencyChange,
  onOpenBooking,
  onOpenPromo,
}: HeroSectionProps) {
  const t = TRANSLATIONS[language];

  return (
    <section id="top" className="relative bg-[#062844]">
      <div className="relative min-h-[480px] w-full overflow-hidden sm:min-h-[540px] lg:min-h-[600px]">
        <ResilientImage
          src={HERO_IMAGE}
          alt="Aerial panorama of Wayag and Piaynemo karst islands in Raja Ampat"
          className="absolute inset-0 h-full w-full object-cover object-center"
          fallbackLabel="Raja Ampat · travelespapua.com"
        />

        {/* Measured Ocean Gradient Scrim for WCAG AA contrast */}
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#041b30]/80 via-[#062844]/68 to-[#041b30]/88 sm:bg-gradient-to-r sm:from-[#041b30]/88 sm:via-[#062844]/68 sm:to-[#062844]/22"
          aria-hidden="true"
        />
        <div
          className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#041b30]/80 to-transparent"
          aria-hidden="true"
        />

        {/* Foreground Content */}
        <div className="relative mx-auto flex min-h-[480px] max-w-7xl flex-col justify-between px-4 py-5 sm:min-h-[540px] sm:px-6 sm:py-6 lg:min-h-[600px] lg:px-8 lg:py-8">
          {/* Language & Currency Bar (cleanly placed in Hero rather than cluttering Top Bar) */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
            <p className="text-xs font-medium tracking-wide text-[#bfe9e4]">
              {t.hero.kicker}
            </p>

            <LocaleDropdowns
              language={language}
              currency={currency}
              onLanguageChange={onLanguageChange}
              onCurrencyChange={onCurrencyChange}
              variant="hero"
            />
          </div>

          {/* Hero Main Copy */}
          <div className="my-auto max-w-2xl py-8 sm:py-10 lg:py-12">
            <h1 className="font-display text-[clamp(2rem,5vw,3.75rem)] font-semibold leading-[1.08] tracking-tight text-white">
              {t.hero.title}
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#e2f2f5] sm:mt-5 sm:text-base lg:text-lg">
              {t.hero.subtitle}
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              <button
                type="button"
                onClick={onOpenBooking}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#14845b] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1c9c6d] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:min-h-0 sm:w-auto"
              >
                {t.hero.primaryCta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              {isPromoActive(promo) && (
                <button
                  type="button"
                  onClick={onOpenPromo}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg border border-white/35 bg-white/12 px-5 py-3 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/22 whitespace-nowrap shrink-0 sm:min-h-0 sm:w-auto"
                >
                  {t.hero.promoCta}
                  {promo.discountPercent > 0 ? ` · -${promo.discountPercent}%` : ''}
                </button>
              )}
            </div>
          </div>

          <div className="h-1" />
        </div>
      </div>
    </section>
  );
}
