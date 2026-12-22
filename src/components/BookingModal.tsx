import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import type {
  Booking,
  CatalogData,
  Currency,
  ItemCategory,
  Language,
} from '../types';
import { TRANSLATIONS } from '../data/translations';
import {
  calculateBookingTotal,
  formatEur,
  formatIdr,
  formatPrice,
  formatUsd,
  getLocalDateIso,
  getLocalizedValue,
  isPromoActive,
  validateBookingInput,
} from '../utils/booking';

interface BookingModalProps {
  open: boolean;
  catalog: CatalogData;
  language: Language;
  currency: Currency;
  initialCategory?: ItemCategory;
  initialItemId?: string;
  applyPromo?: boolean;
  onClose: () => void;
}

export function BookingModal({
  open,
  catalog,
  language,
  currency,
  initialCategory = 'trip',
  initialItemId,
  applyPromo = false,
  onClose,
}: BookingModalProps) {
  const t = TRANSLATIONS[language];
  const [category, setCategory] = useState<ItemCategory>(initialCategory);
  const [itemId, setItemId] = useState<string>('');
  const [guestName, setGuestName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [nationality, setNationality] = useState('');
  const [checkInDate, setCheckInDate] = useState('');
  const [guestsInput, setGuestsInput] = useState('2');
  const [nightsInput, setNightsInput] = useState('3');
  const [notes, setNotes] = useState('');
  const [promoApplied, setPromoApplied] = useState(applyPromo);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  const itemsForCategory = useMemo(() => {
    if (category === 'trip') {
      return catalog.trips.map((tr) => ({
        id: tr.id,
        label: `${getLocalizedValue(tr.title, language)} (${getLocalizedValue(tr.durationLabel, language)})`,
        unitPriceIdr: tr.priceIdr,
      }));
    }
    if (category === 'homestay') {
      return catalog.homestays.map((h) => ({
        id: h.id,
        label: `${getLocalizedValue(h.title, language)} · ${h.island}`,
        unitPriceIdr: h.pricePerNightIdr,
      }));
    }
    return catalog.diving.map((d) => ({
      id: d.id,
      label: `${getLocalizedValue(d.title, language)} (${d.divesCount}x)`,
      unitPriceIdr: d.priceIdr,
    }));
  }, [category, catalog, language]);

  useEffect(() => {
    if (!open) return;
    setCategory(initialCategory);
    setPromoApplied(applyPromo);
    setConfirmedBooking(null);
    setErrors({});
    setSubmitError('');

    const defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() + 14);
    const defaultIso = getLocalDateIso(defaultDate);
    setCheckInDate((prev) => prev || defaultIso);

    if (initialItemId) {
      setItemId(initialItemId);
    } else {
      setItemId('');
    }
  }, [open, initialCategory, initialItemId, applyPromo]);

  useEffect(() => {
    if (!open) return;
    if (!itemsForCategory.some((i) => i.id === itemId)) {
      setItemId(itemsForCategory[0]?.id ?? '');
    }
  }, [open, itemsForCategory, itemId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  const todayIso = getLocalDateIso();
  const parsedGuests = guestsInput.trim() === '' ? NaN : Number(guestsInput);
  const parsedNights = nightsInput.trim() === '' ? NaN : Number(nightsInput);
  const safePreviewGuests = Number.isFinite(parsedGuests) && parsedGuests >= 1 ? Math.floor(parsedGuests) : 1;
  const safePreviewNights = Number.isFinite(parsedNights) && parsedNights >= 1 ? Math.floor(parsedNights) : 1;

  const activeItem = itemsForCategory.find((i) => i.id === itemId) ?? itemsForCategory[0];
  const discountPercent =
    promoApplied &&
    category === 'trip' &&
    isPromoActive(catalog.promo, todayIso) &&
    catalog.promo.tripId === activeItem?.id &&
    safePreviewGuests >= 2
      ? catalog.promo.discountPercent
      : 0;

  const estimate = calculateBookingTotal({
    unitPriceIdr: activeItem?.unitPriceIdr ?? 0,
    category,
    guests: safePreviewGuests,
    nights: safePreviewNights,
    discountPercent,
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    const validation = validateBookingInput(
      {
        guestName,
        email,
        phone,
        checkInDate,
        guests: parsedGuests,
        nights: category === 'homestay' ? parsedNights : 1,
        category,
      },
      todayIso
    );
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    if (!activeItem) {
      setSubmitError(t.booking.errors.submit_failed);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          itemId: activeItem.id,
          guestName,
          email,
          phone,
          nationality,
          checkInDate,
          guests: parsedGuests,
          nights: category === 'homestay' ? parsedNights : 1,
          notes,
          language,
          applyPromo: promoApplied,
        }),
      });
      const data = (await res.json().catch(() => null)) as
        | (Booking & { errors?: Record<string, string>; error?: string })
        | null;
      if (!res.ok || !data) {
        if (data?.errors) setErrors(data.errors);
        setSubmitError(data?.error || t.booking.errors.submit_failed);
        return;
      }
      setConfirmedBooking(data);
    } catch {
      setSubmitError(t.booking.errors.submit_failed);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#041b30]/70 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-start justify-between border-b border-[#d4e5e2] bg-[#f6faf9] px-4 py-3 sm:px-5 sm:py-3.5">
          <div>
            <h2
              id="booking-modal-title"
              className="font-display text-lg font-semibold text-[#062844] sm:text-xl"
            >
              {confirmedBooking ? t.booking.receiptTitle : t.booking.title}
            </h2>
            <p className="mt-0.5 text-xs text-[#4a6572]">
              {confirmedBooking ? t.booking.receiptSubtitle : t.booking.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.modal.close}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#4a6572] transition-colors hover:bg-[#e0f2f4] hover:text-[#062844]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {confirmedBooking ? (
          <div className="overflow-y-auto p-4 sm:p-5">
            <div className="rounded-xl border border-[#cde5da] bg-[#f2faf6] p-4">
              <div className="flex items-center gap-3 text-[#0f6b49]">
                <CheckCircle2 className="h-7 w-7 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-xs font-medium text-[#14845b]">
                    {t.booking.bookingCodeLabel}
                  </p>
                  <p className="font-mono text-2xl font-semibold tracking-tight text-[#062844] tabular-nums">
                    {confirmedBooking.code}
                  </p>
                </div>
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[#cde5da] pt-3.5 text-xs">
                <div>
                  <dt className="text-[11px] text-[#4a6572]">{t.booking.packageLabel}</dt>
                  <dd className="mt-0.5 font-semibold text-[#062844]">
                    {confirmedBooking.itemTitle}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-[#4a6572]">{t.booking.nameLabel}</dt>
                  <dd className="mt-0.5 font-semibold text-[#062844]">
                    {confirmedBooking.guestName}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-[#4a6572]">{t.booking.dateLabel}</dt>
                  <dd className="mt-0.5 font-mono text-[#062844] tabular-nums">
                    {confirmedBooking.checkInDate}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-[#4a6572]">{t.booking.guestsLabel}</dt>
                  <dd className="mt-0.5 font-semibold text-[#062844] tabular-nums">
                    {confirmedBooking.guests}
                    {confirmedBooking.category === 'homestay'
                      ? ` · ${confirmedBooking.nights} ${t.booking.nightsLabel}`
                      : ''}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-[#4a6572]">{t.booking.totalEstimate}</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-[#062844] tabular-nums">
                    {formatPrice(confirmedBooking.totalIdr, currency)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-[#4a6572]">Status</dt>
                  <dd className="mt-0.5 font-semibold text-[#0a7e8c]">
                    {t.booking.statusPending}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg bg-[#062844] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0a3673] sm:text-sm"
              >
                {t.booking.doneButton}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col" noValidate>
            <div className="overflow-y-auto p-4 sm:p-5">
            {/* Category Tabs */}
            <div>
              <span className="block text-[11px] font-semibold text-[#062844]">
                {t.booking.categoryLabel}
              </span>
              <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-lg bg-[#edf5f4] p-1">
                {(
                  [
                    { key: 'trip', label: t.booking.catTrip },
                    { key: 'homestay', label: t.booking.catHomestay },
                    { key: 'diving', label: t.booking.catDiving },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setCategory(tab.key)}
                    className={`rounded-md px-2 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      category === tab.key
                        ? 'bg-white text-[#062844] shadow-sm'
                        : 'text-[#4a6572] hover:text-[#062844]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Package Selection */}
            <div className="mt-3">
              <label
                htmlFor="booking-package"
                className="block text-[11px] font-semibold text-[#062844]"
              >
                {t.booking.packageLabel}
              </label>
              <select
                id="booking-package"
                value={itemId}
                onChange={(e) => setItemId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#c3d9d5] bg-white px-3 py-2 text-xs text-[#173142] focus:border-[#0a7e8c] focus:outline-none focus:ring-2 focus:ring-[#0a7e8c]/20 sm:text-sm"
              >
                {itemsForCategory.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="booking-name"
                  className="block text-[11px] font-semibold text-[#062844]"
                >
                  {t.booking.nameLabel} *
                </label>
                <input
                  id="booking-name"
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder={t.booking.namePlaceholder}
                  className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-xs text-[#173142] focus:border-[#0a7e8c] focus:outline-none focus:ring-2 focus:ring-[#0a7e8c]/20 sm:text-sm"
                />
                {errors.guestName && (
                  <p className="mt-1 text-[11px] text-red-700">
                    {t.booking.errors[errors.guestName as keyof typeof t.booking.errors] ??
                      errors.guestName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="booking-email"
                  className="block text-[11px] font-semibold text-[#062844]"
                >
                  {t.booking.emailLabel} *
                </label>
                <input
                  id="booking-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.booking.emailPlaceholder}
                  className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-xs text-[#173142] focus:border-[#0a7e8c] focus:outline-none focus:ring-2 focus:ring-[#0a7e8c]/20 sm:text-sm"
                />
                {errors.email && (
                  <p className="mt-1 text-[11px] text-red-700">
                    {t.booking.errors[errors.email as keyof typeof t.booking.errors] ??
                      errors.email}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="booking-phone"
                  className="block text-[11px] font-semibold text-[#062844]"
                >
                  {t.booking.phoneLabel} *
                </label>
                <input
                  id="booking-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={t.booking.phonePlaceholder}
                  className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-xs text-[#173142] focus:border-[#0a7e8c] focus:outline-none focus:ring-2 focus:ring-[#0a7e8c]/20 sm:text-sm"
                />
                {errors.phone && (
                  <p className="mt-1 text-[11px] text-red-700">
                    {t.booking.errors[errors.phone as keyof typeof t.booking.errors] ??
                      errors.phone}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="booking-nationality"
                  className="block text-[11px] font-semibold text-[#062844]"
                >
                  {t.booking.nationalityLabel}
                </label>
                <input
                  id="booking-nationality"
                  type="text"
                  value={nationality}
                  onChange={(e) => setNationality(e.target.value)}
                  placeholder={t.booking.nationalityPlaceholder}
                  className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-xs text-[#173142] focus:border-[#0a7e8c] focus:outline-none focus:ring-2 focus:ring-[#0a7e8c]/20 sm:text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="booking-date"
                  className="block text-[11px] font-semibold text-[#062844]"
                >
                  {t.booking.dateLabel} *
                </label>
                <input
                  id="booking-date"
                  type="date"
                  min={todayIso}
                  value={checkInDate}
                  onChange={(e) => setCheckInDate(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-xs text-[#173142] tabular-nums focus:border-[#0a7e8c] focus:outline-none focus:ring-2 focus:ring-[#0a7e8c]/20 sm:text-sm"
                />
                {errors.checkInDate && (
                  <p className="mt-1 text-[11px] text-red-700">
                    {t.booking.errors[errors.checkInDate as keyof typeof t.booking.errors] ??
                      errors.checkInDate}
                  </p>
                )}
              </div>

              <div className={`grid gap-2.5 ${category === 'homestay' ? 'grid-cols-2' : 'grid-cols-1'}`}>
                <div>
                  <label
                    htmlFor="booking-guests"
                    className="block text-[11px] font-semibold text-[#062844]"
                  >
                    {t.booking.guestsLabel}
                  </label>
                  <input
                    id="booking-guests"
                    type="number"
                    min={1}
                    max={30}
                    step={1}
                    value={guestsInput}
                    onChange={(e) => setGuestsInput(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-xs text-[#173142] tabular-nums focus:border-[#0a7e8c] focus:outline-none focus:ring-2 focus:ring-[#0a7e8c]/20 sm:text-sm"
                  />
                  {errors.guests && (
                    <p className="mt-1 text-[11px] text-red-700">
                      {t.booking.errors[errors.guests as keyof typeof t.booking.errors]}
                    </p>
                  )}
                </div>

                {category === 'homestay' && (
                  <div>
                    <label
                      htmlFor="booking-nights"
                      className="block text-[11px] font-semibold text-[#062844]"
                    >
                      {t.booking.nightsLabel}
                    </label>
                    <input
                      id="booking-nights"
                      type="number"
                      min={1}
                      max={30}
                      step={1}
                      value={nightsInput}
                      onChange={(e) => setNightsInput(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-xs text-[#173142] tabular-nums focus:border-[#0a7e8c] focus:outline-none focus:ring-2 focus:ring-[#0a7e8c]/20 sm:text-sm"
                    />
                    {errors.nights && (
                      <p className="mt-1 text-[11px] text-red-700">
                        {t.booking.errors[errors.nights as keyof typeof t.booking.errors]}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-3">
              <label
                htmlFor="booking-notes"
                className="block text-[11px] font-semibold text-[#062844]"
              >
                {t.booking.notesLabel}
              </label>
              <textarea
                id="booking-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t.booking.notesPlaceholder}
                className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-1.5 text-xs text-[#173142] focus:border-[#0a7e8c] focus:outline-none focus:ring-2 focus:ring-[#0a7e8c]/20 sm:text-sm"
              />
            </div>

            {submitError && (
              <div
                className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
                role="alert"
              >
                {submitError}
              </div>
            )}
            </div>

            {/* Sticky Total Estimate & Submit */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#d4e5e2] bg-[#f6faf9] px-4 py-3 sm:px-5">
              <div>
                <p className="text-[11px] text-[#4a6572]">
                  {t.booking.totalEstimate}
                  {discountPercent > 0 ? ` · -${discountPercent}%` : ''}
                </p>
                <p className="font-mono text-base font-semibold leading-tight text-[#062844] tabular-nums sm:text-lg">
                  {formatPrice(estimate.totalIdr, currency)}
                </p>
                <p className="font-mono text-[11px] text-[#4a6572] tabular-nums">
                  ≈{' '}
                  {currency === 'IDR'
                    ? `${formatUsd(estimate.totalIdr)} · ${formatEur(estimate.totalIdr)}`
                    : currency === 'USD'
                      ? `${formatIdr(estimate.totalIdr)} · ${formatEur(estimate.totalIdr)}`
                      : `${formatIdr(estimate.totalIdr)} · ${formatUsd(estimate.totalIdr)}`}
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="shrink-0 rounded-lg bg-[#14845b] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#0f6b49] disabled:opacity-60 whitespace-nowrap sm:text-sm"
              >
                {submitting ? t.booking.submitting : t.booking.submit}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
