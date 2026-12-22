import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBookingTotal,
  formatEur,
  formatIdr,
  formatPrice,
  formatUsd,
  generateBookingCode,
  isPromoActive,
  isSafeUrl,
  isValidIsoDate,
  validateBookingInput,
} from './booking';

test('calculateBookingTotal multiplies guests for trip and diving packages', () => {
  const trip = calculateBookingTotal({
    unitPriceIdr: 4500000,
    category: 'trip',
    guests: 3,
    nights: 1,
  });
  assert.equal(trip.totalIdr, 13500000);
  assert.equal(trip.totalUsd, Math.round(13500000 / 15800));
});

test('calculateBookingTotal multiplies nights and guests for homestays and applies discount', () => {
  const stay = calculateBookingTotal({
    unitPriceIdr: 950000,
    category: 'homestay',
    guests: 2,
    nights: 4,
    discountPercent: 10,
  });
  assert.equal(stay.totalIdr, Math.round(950000 * 2 * 4 * 0.9));
});

test('formatIdr, formatUsd, formatEur, and formatPrice produce tabular friendly formatted strings', () => {
  assert.equal(formatIdr(4500000), 'Rp 4.500.000');
  assert.equal(formatUsd(1580000), 'USD $100');
  assert.equal(formatEur(1720000), 'EUR €100');
  assert.equal(formatPrice(1720000, 'EUR'), 'EUR €100');
  assert.equal(formatPrice(1580000, 'USD'), 'USD $100');
  assert.equal(formatPrice(4500000, 'IDR'), 'Rp 4.500.000');
});

test('generateBookingCode follows TEP-YYYY-XXXX format', () => {
  const code = generateBookingCode(new Date('2026-08-12T00:00:00Z'), 234);
  assert.equal(code, 'TEP-2026-1234');
});

test('isSafeUrl allows relative and http(s) URLs and rejects unsafe schemes', () => {
  assert.equal(isSafeUrl('/uploads/photo.jpg'), true);
  assert.equal(isSafeUrl('https://travelespapua.com/img.png'), true);
  assert.equal(isSafeUrl('javascript:alert(1)'), false);
  assert.equal(isSafeUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeUrl('//evil.example/x.png'), false);
});

test('validateBookingInput catches missing or invalid fields', () => {
  const invalid = validateBookingInput(
    {
      guestName: 'A',
      email: 'not-an-email',
      phone: '123',
      checkInDate: '2026-01-01',
      guests: 0,
      nights: 0,
      category: 'homestay',
    },
    '2026-12-21'
  );
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.guestName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.checkInDate);
  assert.ok(invalid.errors.guests);
  assert.ok(invalid.errors.nights);

  const valid = validateBookingInput(
    {
      guestName: 'Budi Santoso',
      email: 'budi@example.com',
      phone: '+6281234567890',
      checkInDate: '2027-02-15',
      guests: 2,
      nights: 3,
      category: 'homestay',
    },
    '2026-12-21'
  );
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('validateBookingInput rejects non-digit phones, impossible calendar dates, and decimal counts', () => {
  const res = validateBookingInput(
    {
      guestName: 'Test User',
      email: 'test@example.com',
      phone: '++++++++',
      checkInDate: '2027-02-31',
      guests: 2.5,
      nights: 1.5,
      category: 'homestay',
    },
    '2026-12-21'
  );
  assert.equal(res.valid, false);
  assert.equal(res.errors.phone, 'phone_invalid');
  assert.equal(res.errors.checkInDate, 'date_required');
  assert.equal(res.errors.guests, 'guests_invalid');
  assert.equal(res.errors.nights, 'nights_invalid');
});

test('isValidIsoDate and isPromoActive validate calendar dates and expiration', () => {
  assert.equal(isValidIsoDate('2027-02-28'), true);
  assert.equal(isValidIsoDate('2027-02-30'), false);
  assert.equal(isValidIsoDate('2028-02-29'), true);
  assert.equal(isPromoActive({ enabled: true, validUntil: '2027-03-31' }, '2026-12-21'), true);
  assert.equal(isPromoActive({ enabled: true, validUntil: '2026-12-20' }, '2026-12-21'), false);
  assert.equal(isPromoActive({ enabled: false, validUntil: '2027-03-31' }, '2026-12-21'), false);
  assert.equal(isPromoActive({ enabled: true, validUntil: '2027-02-31' }, '2026-12-21'), false);
});
