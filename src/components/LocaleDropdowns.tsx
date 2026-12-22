import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Coins, Globe } from 'lucide-react';
import type { Currency, Language } from '../types';

export const AVAILABLE_LANGUAGES: Array<{ code: Language; short: string; label: string }> = [
  { code: 'id', short: 'ID', label: 'Bahasa Indonesia' },
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'de', short: 'DE', label: 'Deutsch' },
  { code: 'ja', short: 'JA', label: '日本語' },
];

export const AVAILABLE_CURRENCIES: Array<{ code: Currency; symbol: string; label: string }> = [
  { code: 'IDR', symbol: 'Rp', label: 'Rupiah' },
  { code: 'USD', symbol: '$', label: 'US Dollar' },
  { code: 'EUR', symbol: '€', label: 'Euro' },
];

interface LocaleDropdownsProps {
  language: Language;
  currency: Currency;
  onLanguageChange: (lang: Language) => void;
  onCurrencyChange: (cur: Currency) => void;
  variant?: 'hero' | 'light';
}

export function LocaleDropdowns({
  language,
  currency,
  onLanguageChange,
  onCurrencyChange,
  variant = 'hero',
}: LocaleDropdownsProps) {
  const [openMenu, setOpenMenu] = useState<'lang' | 'currency' | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openMenu) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenu]);

  const currentLang =
    AVAILABLE_LANGUAGES.find((item) => item.code === language) ?? AVAILABLE_LANGUAGES[0];
  const currentCurrency =
    AVAILABLE_CURRENCIES.find((item) => item.code === currency) ?? AVAILABLE_CURRENCIES[0];

  const isHero = variant === 'hero';
  const triggerClass = isHero
    ? 'inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/25 bg-[#041b30]/70 px-2.5 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-[#041b30]/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap'
    : 'inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#c3d9d5] bg-[#f4faf9] px-3 text-xs font-semibold text-[#062844] transition-colors hover:bg-[#e5f3f1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a7e8c] whitespace-nowrap';

  const iconClass = isHero ? 'h-3.5 w-3.5 text-[#a7f3d0]' : 'h-3.5 w-3.5 text-[#0a7e8c]';
  const menuAlignClass = isHero ? 'left-0 sm:left-auto sm:right-0' : 'left-0';

  return (
    <div ref={containerRef} className="relative flex items-center gap-2">
      {/* Language Dropdown */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpenMenu((prev) => (prev === 'lang' ? null : 'lang'))}
          aria-haspopup="listbox"
          aria-expanded={openMenu === 'lang'}
          aria-label="Pilih bahasa / Select language"
          className={triggerClass}
        >
          <Globe className={iconClass} aria-hidden="true" />
          <span>{currentLang.short}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 opacity-80 transition-transform duration-150 ${
              openMenu === 'lang' ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>

        {openMenu === 'lang' && (
          <div
            role="listbox"
            aria-label="Language options"
            className={`absolute ${menuAlignClass} top-full z-50 mt-1.5 w-44 overflow-hidden rounded-xl border border-[#d4e5e2] bg-white p-1 shadow-xl`}
          >
            {AVAILABLE_LANGUAGES.map((item) => {
              const active = language === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    onLanguageChange(item.code);
                    setOpenMenu(null);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                    active
                      ? 'bg-[#edf7f4] font-semibold text-[#062844]'
                      : 'text-[#365160] hover:bg-[#f4faf9] hover:text-[#062844]'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-semibold text-[#0a7e8c]">
                      {item.short}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  {active && <Check className="h-3.5 w-3.5 text-[#14845b]" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Currency Dropdown */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpenMenu((prev) => (prev === 'currency' ? null : 'currency'))}
          aria-haspopup="listbox"
          aria-expanded={openMenu === 'currency'}
          aria-label="Pilih mata uang / Select currency"
          className={triggerClass}
        >
          <Coins className={iconClass} aria-hidden="true" />
          <span>{currentCurrency.code}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 opacity-80 transition-transform duration-150 ${
              openMenu === 'currency' ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>

        {openMenu === 'currency' && (
          <div
            role="listbox"
            aria-label="Currency options"
            className="absolute left-0 top-full z-50 mt-1.5 w-44 overflow-hidden rounded-xl border border-[#d4e5e2] bg-white p-1 shadow-xl sm:left-auto sm:right-0"
          >
            {AVAILABLE_CURRENCIES.map((item) => {
              const active = currency === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    onCurrencyChange(item.code);
                    setOpenMenu(null);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                    active
                      ? 'bg-[#edf7f4] font-semibold text-[#062844]'
                      : 'text-[#365160] hover:bg-[#f4faf9] hover:text-[#062844]'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="w-7 font-mono text-[11px] font-semibold text-[#14845b]">
                      {item.code}
                    </span>
                    <span>
                      {item.label} ({item.symbol})
                    </span>
                  </span>
                  {active && <Check className="h-3.5 w-3.5 text-[#14845b]" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
