import type { Currency, ItemCategory, Language } from '../types';

export const IDR_PER_USD = 15800;
export const IDR_PER_EUR = 17200;

export interface BookingValidationInput {
  guestName: string;
  email: string;
  phone: string;
  checkInDate: string;
  guests: number;
  nights: number;
  category: ItemCategory;
}

export interface BookingValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function calculateBookingTotal(params: {
  unitPriceIdr: number;
  category: ItemCategory;
  guests: number;
  nights: number;
  discountPercent?: number;
}): { totalIdr: number; totalUsd: number } {
  const safeGuests = Math.max(1, Math.min(30, Math.floor(params.guests || 1)));
  const safeNights = Math.max(1, Math.min(30, Math.floor(params.nights || 1)));
  const safeUnitPrice = Math.max(0, Math.round(params.unitPriceIdr || 0));
  const safeDiscount = Math.max(0, Math.min(50, params.discountPercent || 0));

  const subtotal =
    params.category === 'homestay'
      ? safeUnitPrice * safeNights * safeGuests
      : safeUnitPrice * safeGuests;

  const totalIdr = Math.round(subtotal * (1 - safeDiscount / 100));
  const totalUsd = Math.round(totalIdr / IDR_PER_USD);
  return { totalIdr, totalUsd };
}

export function formatIdr(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `Rp ${safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

export function formatUsd(amountIdr: number): string {
  const usd = Math.round((Number.isFinite(amountIdr) ? amountIdr : 0) / IDR_PER_USD);
  return `USD $${usd.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

export function formatEur(amountIdr: number): string {
  const eur = Math.round((Number.isFinite(amountIdr) ? amountIdr : 0) / IDR_PER_EUR);
  return `EUR €${eur.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

export function formatPrice(amountIdr: number, currency: Currency): string {
  if (currency === 'USD') return formatUsd(amountIdr);
  if (currency === 'EUR') return formatEur(amountIdr);
  return formatIdr(amountIdr);
}

export function generateBookingCode(now: Date = new Date(), randomSuffix?: number): string {
  const year = now.getFullYear();
  const suffix =
    typeof randomSuffix === 'number'
      ? Math.abs(Math.floor(randomSuffix)) % 9000 + 1000
      : Math.floor(1000 + Math.random() * 9000);
  return `TEP-${year}-${suffix}`;
}

export function isSafeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getLocalizedValue<T extends { id: string; en: string; de: string; ja: string }>(
  text: T | string,
  lang: Language
): string {
  if (typeof text === 'string') return text;
  return text[lang] || text.id || text.en || '';
}

export function validateBookingInput(
  input: BookingValidationInput,
  todayIso?: string
): BookingValidationResult {
  const errors: Record<string, string> = {};

  if (!input.guestName || input.guestName.trim().length < 2) {
    errors.guestName = 'name_required';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!input.email || !emailRegex.test(input.email.trim())) {
    errors.email = 'email_invalid';
  }

  const cleanedPhone = (input.phone || '').replace(/[^\d+]/g, '');
  if (cleanedPhone.length < 8) {
    errors.phone = 'phone_invalid';
  }

  if (!input.checkInDate || !/^\d{4}-\d{2}-\d{2}$/.test(input.checkInDate)) {
    errors.checkInDate = 'date_required';
  } else if (todayIso && input.checkInDate < todayIso) {
    errors.checkInDate = 'date_past';
  }

  if (!Number.isFinite(input.guests) || input.guests < 1 || input.guests > 30) {
    errors.guests = 'guests_invalid';
  }

  if (
    input.category === 'homestay' &&
    (!Number.isFinite(input.nights) || input.nights < 1 || input.nights > 30)
  ) {
    errors.nights = 'nights_invalid';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
