import { Mail, MapPin, Phone } from 'lucide-react';
import type { Language } from '../types';
import { LANGUAGE_NAMES, TRANSLATIONS } from '../data/translations';

const LOGO_SRC = '/assets/aistudio/Gemini_Generated_Image_79swl79swl79swl7_971165cb.png';

interface FooterProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onOpenAdmin: () => void;
  onOpenBooking: () => void;
  onNavigateSection: (id: string) => void;
}

export function Footer({
  language,
  onLanguageChange,
  onOpenAdmin,
  onOpenBooking,
  onNavigateSection,
}: FooterProps) {
  const t = TRANSLATIONS[language];

  return (
    <footer className="border-t border-[#0f3c5c] bg-[#062844] text-[#dbecef]">
      <div className="mx-auto max-w-7xl px-4 pb-20 pt-5 sm:px-6 md:py-6 lg:px-8">
        {/* Compact Top Row: Brand + Language (mobile top) + Inline Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
          <div className="flex min-w-0 flex-1 items-center gap-2.5 md:flex-initial">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white p-0.5">
              <img
                src={LOGO_SRC}
                alt="travelespapua.com logo"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <span className="block font-display text-sm font-semibold leading-tight text-white">
                travelespapua.com
              </span>
              <p className="hidden text-[11px] leading-snug text-[#9fc4ce] sm:block md:truncate">
                {t.footer.tagline}
              </p>
            </div>
          </div>

          <div className="order-2 shrink-0 md:order-3">
            <label htmlFor="footer-lang" className="sr-only">
              Select language
            </label>
            <select
              id="footer-lang"
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as Language)}
              className="rounded-md border border-white/20 bg-[#0b3556] px-2 py-1 text-[11px] font-medium text-white focus:border-[#5eead4] focus:outline-none"
            >
              {(['id', 'en', 'de', 'ja'] as Language[]).map((lang) => (
                <option key={lang} value={lang}>
                  {LANGUAGE_NAMES[lang]}
                </option>
              ))}
            </select>
          </div>

          <nav
            aria-label="Footer navigation"
            className="order-3 flex w-full flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#c7e0e6] md:order-2 md:ml-auto md:w-auto md:gap-x-5"
          >
            <button
              type="button"
              onClick={() => onNavigateSection('trips')}
              className="transition-colors hover:text-white whitespace-nowrap"
            >
              {t.nav.trips}
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('homestays')}
              className="transition-colors hover:text-white whitespace-nowrap"
            >
              {t.nav.homestays}
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('diving')}
              className="transition-colors hover:text-white whitespace-nowrap"
            >
              {t.nav.diving}
            </button>
            <button
              type="button"
              onClick={onOpenBooking}
              className="font-medium text-[#7ee3d2] transition-colors hover:text-white whitespace-nowrap"
            >
              {t.nav.bookNow}
            </button>
          </nav>
        </div>

        {/* Compact Bottom Row: Contact Info + Copyright + Admin */}
        <div className="mt-4 flex flex-col gap-2.5 border-t border-white/12 pt-3.5 text-[11px] text-[#9ec0c9] sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#5eead4]" aria-hidden="true" />
              <span>{t.footer.officeAddress}</span>
            </span>
            <a
              href="mailto:info@travelespapua.com"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
            >
              <Mail className="h-3.5 w-3.5 shrink-0 text-[#5eead4]" aria-hidden="true" />
              <span>info@travelespapua.com</span>
            </a>
            <a
              href="tel:+6281248009123"
              className="inline-flex items-center gap-1.5 font-mono transition-colors hover:text-white tabular-nums"
            >
              <Phone className="h-3.5 w-3.5 shrink-0 text-[#5eead4]" aria-hidden="true" />
              <span>+62 812-4800-9123</span>
            </a>
          </div>

          <div className="flex items-center gap-4">
            <p>{t.footer.copyright}</p>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="font-medium text-[#9ceadb] underline-offset-4 transition-colors hover:text-white hover:underline whitespace-nowrap"
            >
              {t.footer.adminPortal}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
