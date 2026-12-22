import { useState } from 'react';
import { LogIn, Menu, X } from 'lucide-react';
import type { Currency, Language } from '../types';
import { TRANSLATIONS } from '../data/translations';
import { LocaleDropdowns } from './LocaleDropdowns';

const LOGO_SRC = '/assets/aistudio/Gemini_Generated_Image_79swl79swl79swl7_971165cb.png';

interface HeaderProps {
  language: Language;
  currency: Currency;
  activeView?: 'home' | 'accommodations' | 'diving' | 'admin';
  onLanguageChange: (lang: Language) => void;
  onCurrencyChange: (cur: Currency) => void;
  onOpenBooking: () => void;
  onOpenAdmin: () => void;
  onOpenAccommodations?: () => void;
  onOpenDiving?: () => void;
  onGoHome: () => void;
}

export function Header({
  language,
  currency,
  activeView = 'home',
  onLanguageChange,
  onCurrencyChange,
  onOpenBooking,
  onOpenAdmin,
  onOpenAccommodations,
  onOpenDiving,
  onGoHome,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const t = TRANSLATIONS[language];
  const loginLabel =
    language === 'de' ? 'Anmelden' : language === 'ja' ? 'ログイン' : 'Login';

  const handleNav = (sectionId: string) => {
    setMenuOpen(false);
    onGoHome();
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 30);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#d4e5e2] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 md:h-16 md:gap-8 lg:px-8">
        {/* Zone 1: Brand mark & wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onGoHome();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex min-w-0 shrink-0 items-center gap-2 whitespace-nowrap text-[#062844] transition-opacity hover:opacity-90 sm:gap-2.5"
        >
          <img
            src={LOGO_SRC}
            alt="travelespapua.com compass logo"
            className="h-8 w-8 shrink-0 object-contain mix-blend-multiply sm:h-9 sm:w-9"
          />
          <span className="font-display text-base font-semibold tracking-tight text-[#062844] sm:text-lg">
            travelespapua.com
          </span>
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-5 md:flex lg:gap-7"
        >
          <button
            type="button"
            onClick={() => handleNav('trips')}
            className="shrink-0 whitespace-nowrap border-b-2 border-transparent py-1 text-sm font-medium text-[#365160] transition-colors hover:border-[#0a7e8c] hover:text-[#062844]"
          >
            {t.nav.trips}
          </button>
          <button
            type="button"
            onClick={() => {
              if (onOpenAccommodations) {
                onOpenAccommodations();
              } else {
                handleNav('homestays');
              }
            }}
            className={`shrink-0 whitespace-nowrap border-b-2 py-1 text-sm font-medium transition-colors hover:border-[#0a7e8c] hover:text-[#062844] ${
              activeView === 'accommodations'
                ? 'border-[#14845b] text-[#062844]'
                : 'border-transparent text-[#365160]'
            }`}
          >
            {t.nav.homestays}
          </button>
          <button
            type="button"
            onClick={() => {
              if (onOpenDiving) {
                onOpenDiving();
              } else {
                handleNav('diving');
              }
            }}
            className={`shrink-0 whitespace-nowrap border-b-2 py-1 text-sm font-medium transition-colors hover:border-[#0a7e8c] hover:text-[#062844] ${
              activeView === 'diving'
                ? 'border-[#0a7e8c] text-[#062844]'
                : 'border-transparent text-[#365160]'
            }`}
          >
            {t.nav.diving}
          </button>
          <button
            type="button"
            onClick={() => handleNav('about')}
            className="shrink-0 whitespace-nowrap border-b-2 border-transparent py-1 text-sm font-medium text-[#365160] transition-colors hover:border-[#0a7e8c] hover:text-[#062844]"
          >
            {t.nav.about}
          </button>
          <button
            type="button"
            onClick={onOpenAdmin}
            aria-label={t.nav.admin}
            className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3.5 py-1.5 text-xs font-semibold shadow-xs transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#062844] ${
              activeView === 'admin'
                ? 'border-[#062844] bg-[#062844] text-white shadow-sm'
                : 'border-[#062844]/20 bg-[#f4f9f8] text-[#062844] hover:border-[#062844] hover:bg-[#062844] hover:text-white'
            }`}
          >
            <LogIn className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{loginLabel}</span>
          </button>
        </nav>

        {/* Zone 3: 1 primary CTA on desktop + menu trigger on mobile */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenBooking}
            className="hidden shrink-0 whitespace-nowrap rounded-lg bg-[#14845b] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0f6b49] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14845b] md:inline-flex"
          >
            {t.nav.bookNow}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-[#062844] transition-colors hover:bg-[#e0f2f4] md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="border-t border-[#d4e5e2] bg-white px-4 pb-5 pt-3 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            <button
              type="button"
              onClick={() => handleNav('trips')}
              className="rounded-lg px-3 py-3 text-left text-base font-medium text-[#173142] hover:bg-[#f2f9fa]"
            >
              {t.nav.trips}
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                if (onOpenAccommodations) {
                  onOpenAccommodations();
                } else {
                  handleNav('homestays');
                }
              }}
              className={`rounded-lg px-3 py-3 text-left text-base font-medium hover:bg-[#f2f9fa] ${
                activeView === 'accommodations'
                  ? 'bg-[#edf7f4] text-[#062844]'
                  : 'text-[#173142]'
              }`}
            >
              {t.nav.homestays}
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                if (onOpenDiving) {
                  onOpenDiving();
                } else {
                  handleNav('diving');
                }
              }}
              className={`rounded-lg px-3 py-3 text-left text-base font-medium hover:bg-[#f2f9fa] ${
                activeView === 'diving'
                  ? 'bg-[#edf7f9] text-[#062844]'
                  : 'text-[#173142]'
              }`}
            >
              {t.nav.diving}
            </button>
            <button
              type="button"
              onClick={() => handleNav('about')}
              className="rounded-lg px-3 py-3 text-left text-base font-medium text-[#173142] hover:bg-[#f2f9fa]"
            >
              {t.nav.about}
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenAdmin();
              }}
              aria-label={t.nav.admin}
              className={`mt-1 inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold transition-colors ${
                activeView === 'admin'
                  ? 'border-[#062844] bg-[#062844] text-white'
                  : 'border-[#062844]/20 bg-[#f4f9f8] text-[#062844] hover:bg-[#062844] hover:text-white'
              }`}
            >
              <LogIn className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{loginLabel}</span>
            </button>
          </nav>

          <div className="mt-4 flex items-center justify-between border-t border-[#d4e5e2] pt-4">
            <LocaleDropdowns
              language={language}
              currency={currency}
              onLanguageChange={onLanguageChange}
              onCurrencyChange={onCurrencyChange}
              variant="light"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onOpenBooking();
            }}
            className="mt-4 w-full rounded-lg bg-[#14845b] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0f6b49]"
          >
            {t.nav.bookNow}
          </button>
        </div>
      )}
    </header>
  );
}
