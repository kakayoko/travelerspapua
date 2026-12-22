import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import dotenv from 'dotenv';
import { SEED_BOOKINGS, SEED_CATALOG } from './src/data/seedData';
import type {
  AccommodationType,
  Booking,
  BookingStatus,
  CatalogData,
  DiveType,
  DivingPackage,
  Homestay,
  ItemCategory,
  Language,
  PopupPromo,
  TripPackage,
} from './src/types';
import {
  calculateBookingTotal,
  generateBookingCode,
  getLocalizedValue,
  isPromoActive,
  isSafeUrl,
  isValidIsoDate,
  validateBookingInput,
} from './src/utils/booking';

dotenv.config();

interface AdminCredential {
  salt: string;
  hash: string;
}

interface StoreSchema {
  catalog: CatalogData;
  bookings: Booking[];
  adminCredential: AdminCredential | null;
}

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';
const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');
const UPLOADS_DIR = path.resolve(ROOT_DIR, 'public', 'uploads');

// Ensure directories exist on startup
fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

function cloneSeed(): StoreSchema {
  return {
    catalog: JSON.parse(JSON.stringify(SEED_CATALOG)) as CatalogData,
    bookings: JSON.parse(JSON.stringify(SEED_BOOKINGS)) as Booking[],
    adminCredential: null,
  };
}

function loadStore(): StoreSchema {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      const initial = cloneSeed();
      fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf-8');
      return initial;
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<StoreSchema>;
    const seed = cloneSeed();
    const rawCatalog = parsed.catalog as Partial<CatalogData> | undefined;
    const rawHomestays = Array.isArray(rawCatalog?.homestays) ? rawCatalog.homestays : seed.catalog.homestays;
    const rawDiving = Array.isArray(rawCatalog?.diving) ? rawCatalog.diving : seed.catalog.diving;
    return {
      catalog: {
        trips: Array.isArray(rawCatalog?.trips) ? rawCatalog.trips : seed.catalog.trips,
        homestays: rawHomestays.map((h) => ({
          ...h,
          accommodationType:
            h.accommodationType === 'resort' || h.accommodationType === 'penginapan'
              ? h.accommodationType
              : 'homestay',
          gallery:
            Array.isArray(h.gallery) && h.gallery.length > 0 ? h.gallery : [h.imageUrl],
        })),
        diving: rawDiving.map((d) => ({
          ...d,
          diveType:
            d.diveType === 'snorkeling' ||
            d.diveType === 'course' ||
            d.diveType === 'liveaboard'
              ? d.diveType
              : 'fundive',
          gallery:
            Array.isArray(d.gallery) && d.gallery.length > 0 ? d.gallery : [d.imageUrl],
        })),
        promo:
          rawCatalog?.promo && typeof rawCatalog.promo === 'object'
            ? { ...seed.catalog.promo, ...rawCatalog.promo }
            : seed.catalog.promo,
      },
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : seed.bookings,
      adminCredential: parsed.adminCredential ?? null,
    };
  } catch (err) {
    console.error('[store] failed to load store.json, starting from seed:', err);
    return cloneSeed();
  }
}

let store: StoreSchema = loadStore();

function persistStore(): void {
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf-8');
  fs.renameSync(tmpPath, STORE_PATH);
}

// Scrypt password hashing & verification
function hashPassword(password: string): AdminCredential {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function verifyPassword(password: string, cred: AdminCredential): boolean {
  const computed = crypto.scryptSync(password, cred.salt, 64);
  const storedBuf = Buffer.from(cred.hash, 'hex');
  if (computed.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(computed, storedBuf);
}

function getConfiguredEnvPassword(): string | null {
  const raw = process.env.ADMIN_PASSWORD;
  if (!raw) return null;
  const trimmed = raw.trim();
  if (
    !trimmed ||
    trimmed === '""' ||
    trimmed === "''" ||
    /^MY_/i.test(trimmed)
  ) {
    return null;
  }
  return trimmed;
}

function verifyEnvPassword(candidate: string): boolean {
  const envPass = getConfiguredEnvPassword();
  if (!envPass) return false;
  const a = Buffer.from(candidate);
  const b = Buffer.from(envPass);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// Ephemeral in-memory session tokens
interface SessionRecord {
  expiresAt: number;
}
const activeSessions = new Map<string, SessionRecord>();
const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours

function pruneExpiredSessions(now = Date.now()): void {
  for (const [token, record] of activeSessions) {
    if (record.expiresAt < now) {
      activeSessions.delete(token);
    }
  }
}

function createSessionToken(): string {
  pruneExpiredSessions();
  const token = crypto.randomBytes(32).toString('hex');
  activeSessions.set(token, { expiresAt: Date.now() + SESSION_TTL_MS });
  return token;
}

// Lightweight in-memory brute-force protection for admin login
const LOGIN_WINDOW_MS = 1000 * 60 * 15;
const LOGIN_MAX_FAILURES = 10;
const failedLogins = new Map<string, { count: number; resetAt: number }>();

function getClientKey(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function isLoginRateLimited(key: string): boolean {
  const entry = failedLogins.get(key);
  if (!entry) return false;
  if (entry.resetAt < Date.now()) {
    failedLogins.delete(key);
    return false;
  }
  return entry.count >= LOGIN_MAX_FAILURES;
}

function recordLoginFailure(key: string): void {
  const now = Date.now();
  const entry = failedLogins.get(key);
  if (!entry || entry.resetAt < now) {
    failedLogins.set(key, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
    return;
  }
  entry.count += 1;
}

function clearLoginFailures(key: string): void {
  failedLogins.delete(key);
}

function getBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token || null;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = getBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const session = activeSessions.get(token);
  if (!session || session.expiresAt < Date.now()) {
    activeSessions.delete(token);
    res.status(401).json({ error: 'Session expired' });
    return;
  }
  // Sliding expiration
  session.expiresAt = Date.now() + SESSION_TTL_MS;
  next();
}

// Magic byte validation for uploaded images
function detectImageExtension(buffer: Buffer): { ext: string; mime: string } | null {
  if (buffer.length < 12) return null;
  // PNG
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return { ext: 'png', mime: 'image/png' };
  }
  // JPEG
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }
  // WebP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: 'webp', mime: 'image/webp' };
  }
  return null;
}

function sanitizeImageUrl(rawUrl: unknown, fallback: string): string {
  if (typeof rawUrl === 'string' && isSafeUrl(rawUrl)) {
    return rawUrl.trim();
  }
  return fallback;
}

function sanitizeLocalized(raw: unknown, fallback: string) {
  if (typeof raw === 'string') {
    const clean = raw.trim() || fallback;
    return { id: clean, en: clean, de: clean, ja: clean };
  }
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const idVal = typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim() : fallback;
  return {
    id: idVal,
    en: typeof obj.en === 'string' && obj.en.trim() ? obj.en.trim() : idVal,
    de: typeof obj.de === 'string' && obj.de.trim() ? obj.de.trim() : idVal,
    ja: typeof obj.ja === 'string' && obj.ja.trim() ? obj.ja.trim() : idVal,
  };
}

function sanitizeStringArray(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter(Boolean)
    .slice(0, 20);
}

function sanitizeImageArray(raw: unknown, fallbackUrl: string): string[] {
  const list: string[] = [];
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (typeof item === 'string' && isSafeUrl(item)) {
        const clean = item.trim();
        if (!list.includes(clean)) {
          list.push(clean);
        }
      }
      if (list.length >= 8) break;
    }
  }
  if (list.length === 0 && isSafeUrl(fallbackUrl)) {
    list.push(fallbackUrl.trim());
  }
  return list;
}

function sanitizeAccommodationType(raw: unknown, fallback: AccommodationType = 'homestay'): AccommodationType {
  if (raw === 'homestay' || raw === 'resort' || raw === 'penginapan') return raw;
  return fallback;
}

function sanitizeDiveType(raw: unknown, fallback: DiveType = 'fundive'): DiveType {
  if (
    raw === 'snorkeling' ||
    raw === 'fundive' ||
    raw === 'course' ||
    raw === 'liveaboard'
  ) {
    return raw;
  }
  return fallback;
}

function toClampedInt(raw: unknown, fallback: number, min: number, max: number): number {
  const num = Number(raw);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

function createUniqueBookingCode(): string {
  const existing = new Set(store.bookings.map((b) => b.code));
  for (let i = 0; i < 12; i += 1) {
    const candidate = generateBookingCode(new Date(), crypto.randomInt(0, 9000));
    if (!existing.has(candidate)) return candidate;
  }
  return `TEP-${new Date().getFullYear()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
}

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '8mb' }));
app.use((err: { type?: string; status?: number }, _req: Request, res: Response, next: NextFunction) => {
  if (err?.type === 'entity.too.large') {
    res.status(413).json({ error: 'Payload too large. Please keep images under 4 MB.' });
    return;
  }
  if (err?.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Invalid JSON payload' });
    return;
  }
  next(err);
});

// Serve uploaded images safely
app.use(
  '/uploads',
  express.static(UPLOADS_DIR, {
    setHeaders: (res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=86400');
    },
  })
);

// Public Catalog
app.get('/api/catalog', (_req, res) => {
  res.json(store.catalog);
});

// Public Online Booking Creation (computes authoritative price server-side)
app.post('/api/bookings', (req, res) => {
  try {
    const body = req.body as Record<string, unknown>;
    const category = body.category as ItemCategory;
    if (!['trip', 'homestay', 'diving'].includes(category)) {
      res.status(400).json({ error: 'Invalid booking category' });
      return;
    }

    const itemId = typeof body.itemId === 'string' ? body.itemId.trim() : '';
    const guests = Number(body.guests);
    const nights = Number(body.nights || 1);
    const guestName = typeof body.guestName === 'string' ? body.guestName.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const nationality =
      typeof body.nationality === 'string' ? body.nationality.trim().slice(0, 80) : '';
    const checkInDate = typeof body.checkInDate === 'string' ? body.checkInDate.trim() : '';
    const notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 1000) : '';
    const applyPromo = Boolean(body.applyPromo);
    const langCandidate = body.language;
    const language: Language =
      langCandidate === 'en' || langCandidate === 'de' || langCandidate === 'ja'
        ? langCandidate
        : 'id';

    // Use UTC-1 day floor so travelers in eastern/western timezones (e.g. Papua UTC+9) can book same-day trips
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const minDateIso = yesterday.toISOString().slice(0, 10);
    const validation = validateBookingInput(
      { guestName, email, phone, checkInDate, guests, nights, category },
      minDateIso
    );
    if (!validation.valid) {
      res.status(400).json({ error: 'Validation failed', errors: validation.errors });
      return;
    }

    let unitPriceIdr = 0;
    let itemTitle = '';
    let resolvedNights = Math.max(1, Math.floor(nights));
    let discountPercent = 0;

    if (category === 'trip') {
      const trip = store.catalog.trips.find((t) => t.id === itemId);
      if (!trip) {
        res.status(404).json({ error: 'Selected trip package not found' });
        return;
      }
      unitPriceIdr = trip.priceIdr;
      itemTitle = getLocalizedValue(trip.title, language);
      resolvedNights = trip.nights;
      if (
        applyPromo &&
        isPromoActive(store.catalog.promo, minDateIso) &&
        store.catalog.promo.tripId === trip.id &&
        guests >= 2
      ) {
        discountPercent = store.catalog.promo.discountPercent;
      }
    } else if (category === 'homestay') {
      const stay = store.catalog.homestays.find((h) => h.id === itemId);
      if (!stay) {
        res.status(404).json({ error: 'Selected homestay not found' });
        return;
      }
      unitPriceIdr = stay.pricePerNightIdr;
      itemTitle = getLocalizedValue(stay.title, language);
    } else {
      const dive = store.catalog.diving.find((d) => d.id === itemId);
      if (!dive) {
        res.status(404).json({ error: 'Selected diving package not found' });
        return;
      }
      unitPriceIdr = dive.priceIdr;
      itemTitle = getLocalizedValue(dive.title, language);
      resolvedNights = 1;
    }

    const { totalIdr, totalUsd } = calculateBookingTotal({
      unitPriceIdr,
      category,
      guests,
      nights: resolvedNights,
      discountPercent,
    });

    const newBooking: Booking = {
      id: `bk-${crypto.randomUUID()}`,
      code: createUniqueBookingCode(),
      category,
      itemId,
      itemTitle,
      guestName,
      email,
      phone,
      nationality,
      checkInDate,
      guests: Math.floor(guests),
      nights: resolvedNights,
      totalIdr,
      totalUsd,
      notes,
      status: 'pending',
      language,
      createdAt: new Date().toISOString(),
    };

    store.bookings.unshift(newBooking);
    persistStore();
    res.status(201).json(newBooking);
  } catch (err) {
    console.error('[bookings] error creating booking:', err);
    res.status(500).json({ error: 'Unable to save booking' });
  }
});

// Admin Auth Status
app.get('/api/admin/status', (_req, res) => {
  const envManaged = Boolean(getConfiguredEnvPassword());
  const hasPassword = envManaged || Boolean(store.adminCredential);
  res.json({
    envManaged,
    hasPassword,
    needsSetup: !hasPassword,
  });
});

// One-time Admin First-Run Setup (locked once claimed or env configured)
app.post('/api/admin/setup', (req, res) => {
  const envManaged = Boolean(getConfiguredEnvPassword());
  if (envManaged || store.adminCredential) {
    res.status(403).json({ error: 'Admin password is already configured' });
    return;
  }
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (password.length < 6) {
    res.status(400).json({ error: 'Password must be at least 6 characters' });
    return;
  }
  store.adminCredential = hashPassword(password);
  persistStore();
  const token = createSessionToken();
  res.status(201).json({ token });
});

// Admin Login
app.post('/api/admin/login', (req, res) => {
  const clientKey = getClientKey(req);
  if (isLoginRateLimited(clientKey)) {
    res.status(429).json({ error: 'Too many failed login attempts. Please try again later.' });
    return;
  }

  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const envManaged = Boolean(getConfiguredEnvPassword());

  if (!envManaged && !store.adminCredential) {
    res.status(409).json({ error: 'Admin password not initialized yet' });
    return;
  }

  const valid = envManaged
    ? verifyEnvPassword(password)
    : store.adminCredential
      ? verifyPassword(password, store.adminCredential)
      : false;

  if (!valid) {
    recordLoginFailure(clientKey);
    res.status(401).json({ error: 'Invalid admin password' });
    return;
  }

  clearLoginFailures(clientKey);
  const token = createSessionToken();
  res.json({ token });
});

app.post('/api/admin/logout', (req, res) => {
  const token = getBearerToken(req);
  if (token) activeSessions.delete(token);
  res.json({ ok: true });
});

// Admin Image Upload (validates magic bytes, size cap, path traversal safe)
app.post('/api/upload', requireAdmin, (req, res) => {
  try {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Only PNG, JPEG, or WebP images are supported' });
      return;
    }

    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 4 * 1024 * 1024) {
      res.status(413).json({ error: 'Image size must be 4 MB or smaller' });
      return;
    }

    const detected = detectImageExtension(buffer);
    if (!detected) {
      res.status(400).json({ error: 'Uploaded file is not a valid PNG, JPEG, or WebP image' });
      return;
    }

    const filename = `${crypto.randomUUID()}.${detected.ext}`;
    const resolvedPath = path.resolve(UPLOADS_DIR, filename);
    if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload path' });
      return;
    }

    fs.writeFileSync(resolvedPath, buffer);
    res.status(201).json({ url: `/uploads/${filename}` });
  } catch (err) {
    console.error('[upload] error saving image:', err);
    res.status(500).json({ error: 'Failed to store uploaded image' });
  }
});

// Protected Admin Bookings CRUD
app.get('/api/admin/bookings', requireAdmin, (_req, res) => {
  res.json(store.bookings);
});

app.patch('/api/admin/bookings/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const status = req.body?.status as BookingStatus;
  if (!['pending', 'confirmed', 'cancelled'].includes(status)) {
    res.status(400).json({ error: 'Invalid booking status' });
    return;
  }
  const target = store.bookings.find((b) => b.id === id);
  if (!target) {
    res.status(404).json({ error: 'Booking not found' });
    return;
  }
  target.status = status;
  persistStore();
  res.json(target);
});

app.delete('/api/admin/bookings/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const before = store.bookings.length;
  store.bookings = store.bookings.filter((b) => b.id !== id);
  if (store.bookings.length === before) {
    res.status(404).json({ error: 'Booking not found' });
    return;
  }
  persistStore();
  res.json({ ok: true });
});

// Protected Admin Trips CRUD
app.post('/api/admin/trips', requireAdmin, (req, res) => {
  const b = req.body as Record<string, unknown>;
  const title = sanitizeLocalized(b.title, 'New Raja Ampat Trip');
  const nights = toClampedInt(b.nights, 3, 1, 30);
  const newTrip: TripPackage = {
    id: `trip-${crypto.randomUUID().slice(0, 8)}`,
    slug: title.en.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48),
    title,
    location: typeof b.location === 'string' && b.location.trim() ? b.location.trim() : 'Raja Ampat',
    durationLabel: sanitizeLocalized(b.durationLabel, `${nights + 1}D${nights}N`),
    nights,
    priceIdr: toClampedInt(b.priceIdr, 0, 0, 500000000),
    maxGuests: toClampedInt(b.maxGuests, 10, 1, 50),
    featured: Boolean(b.featured),
    routeStyle: b.routeStyle === 'misool' || b.routeStyle === 'kabui' ? b.routeStyle : 'photo',
    imageUrl: sanitizeImageUrl(
      b.imageUrl,
      '/src/assets/images/trip_piaynemo_speedboat_1797865959373.jpg'
    ),
    summary: sanitizeLocalized(b.summary, title.en),
    highlights: sanitizeStringArray(b.highlights),
    includes: sanitizeStringArray(b.includes),
    excludes: sanitizeStringArray(b.excludes),
    itinerary: Array.isArray(b.itinerary)
      ? b.itinerary.slice(0, 14).map((d, idx) => {
          const entry = d as Record<string, unknown>;
          return {
            day: Number(entry.day || idx + 1),
            title: sanitizeLocalized(entry.title, `Day ${idx + 1}`),
            description: sanitizeLocalized(entry.description, ''),
          };
        })
      : [],
  };
  store.catalog.trips.push(newTrip);
  persistStore();
  res.status(201).json(newTrip);
});

app.put('/api/admin/trips/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const idx = store.catalog.trips.findIndex((t) => t.id === id);
  if (idx === -1) {
    res.status(404).json({ error: 'Trip not found' });
    return;
  }
  const existing = store.catalog.trips[idx];
  const b = req.body as Record<string, unknown>;
  const nights = toClampedInt(b.nights, existing.nights, 1, 30);
  const updated: TripPackage = {
    ...existing,
    title: sanitizeLocalized(b.title ?? existing.title, existing.title.id),
    location:
      typeof b.location === 'string' && b.location.trim() ? b.location.trim() : existing.location,
    durationLabel: sanitizeLocalized(b.durationLabel ?? existing.durationLabel, existing.durationLabel.id),
    nights,
    priceIdr: toClampedInt(b.priceIdr, existing.priceIdr, 0, 500000000),
    maxGuests: toClampedInt(b.maxGuests, existing.maxGuests, 1, 50),
    featured: typeof b.featured === 'boolean' ? b.featured : existing.featured,
    routeStyle:
      b.routeStyle === 'misool' || b.routeStyle === 'kabui' || b.routeStyle === 'photo'
        ? b.routeStyle
        : existing.routeStyle,
    imageUrl: sanitizeImageUrl(b.imageUrl, existing.imageUrl),
    summary: sanitizeLocalized(b.summary ?? existing.summary, existing.summary.id),
    highlights: b.highlights ? sanitizeStringArray(b.highlights) : existing.highlights,
    includes: b.includes ? sanitizeStringArray(b.includes) : existing.includes,
    excludes: b.excludes ? sanitizeStringArray(b.excludes) : existing.excludes,
    itinerary: Array.isArray(b.itinerary)
      ? b.itinerary.slice(0, 14).map((d, i) => {
          const entry = d as Record<string, unknown>;
          return {
            day: Number(entry.day || i + 1),
            title: sanitizeLocalized(entry.title, `Day ${i + 1}`),
            description: sanitizeLocalized(entry.description, ''),
          };
        })
      : existing.itinerary,
  };
  store.catalog.trips[idx] = updated;
  persistStore();
  res.json(updated);
});

app.delete('/api/admin/trips/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const before = store.catalog.trips.length;
  store.catalog.trips = store.catalog.trips.filter((t) => t.id !== id);
  if (store.catalog.trips.length === before) {
    res.status(404).json({ error: 'Trip not found' });
    return;
  }
  // Keep promo linked to an existing trip if the previous target was deleted
  if (store.catalog.promo.tripId === id) {
    if (store.catalog.trips.length > 0) {
      store.catalog.promo.tripId = store.catalog.trips[0].id;
    } else {
      store.catalog.promo.tripId = '';
      store.catalog.promo.enabled = false;
    }
  }
  persistStore();
  res.json({ ok: true });
});

// Protected Admin Accommodations (Homestay / Resort / Penginapan) CRUD
app.post('/api/admin/homestays', requireAdmin, (req, res) => {
  const b = req.body as Record<string, unknown>;
  const title = sanitizeLocalized(b.title, 'New Raja Ampat Stay');
  const accommodationType = sanitizeAccommodationType(b.accommodationType, 'homestay');
  const defaultTypeLabel =
    accommodationType === 'resort'
      ? 'Island Resort'
      : accommodationType === 'penginapan'
        ? 'Penginapan / Inn'
        : 'Beachfront Bungalow';
  const coverUrl = sanitizeImageUrl(
    b.imageUrl,
    '/src/assets/images/homestay_beachfront_villa_1797865957317.jpg'
  );
  const gallery = sanitizeImageArray(b.gallery, coverUrl);
  const resolvedCover = gallery[0] ?? coverUrl;
  const newStay: Homestay = {
    id: `home-${crypto.randomUUID().slice(0, 8)}`,
    accommodationType,
    title,
    island: typeof b.island === 'string' && b.island.trim() ? b.island.trim() : 'Raja Ampat',
    typeLabel: sanitizeLocalized(b.typeLabel, defaultTypeLabel),
    pricePerNightIdr: toClampedInt(b.pricePerNightIdr, 0, 0, 500000000),
    capacity: toClampedInt(b.capacity, 2, 1, 20),
    imageUrl: resolvedCover,
    gallery,
    summary: sanitizeLocalized(b.summary, title.en),
    amenities: sanitizeStringArray(b.amenities),
    mealsIncluded: Boolean(b.mealsIncluded ?? true),
    checkInOut: typeof b.checkInOut === 'string' ? b.checkInOut.trim().slice(0, 60) : '',
    distanceNote: typeof b.distanceNote === 'string' ? b.distanceNote.trim().slice(0, 120) : '',
  };
  store.catalog.homestays.push(newStay);
  persistStore();
  res.status(201).json(newStay);
});

app.put('/api/admin/homestays/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const idx = store.catalog.homestays.findIndex((h) => h.id === id);
  if (idx === -1) {
    res.status(404).json({ error: 'Accommodation not found' });
    return;
  }
  const existing = store.catalog.homestays[idx];
  const b = req.body as Record<string, unknown>;
  const coverUrl = sanitizeImageUrl(b.imageUrl, existing.imageUrl);
  const gallery = b.gallery !== undefined
    ? sanitizeImageArray(b.gallery, coverUrl)
    : sanitizeImageArray(existing.gallery, coverUrl);
  const resolvedCover = gallery.includes(coverUrl) ? coverUrl : gallery[0] ?? coverUrl;
  const updated: Homestay = {
    ...existing,
    accommodationType: sanitizeAccommodationType(b.accommodationType, existing.accommodationType),
    title: sanitizeLocalized(b.title ?? existing.title, existing.title.id),
    island: typeof b.island === 'string' && b.island.trim() ? b.island.trim() : existing.island,
    typeLabel: sanitizeLocalized(b.typeLabel ?? existing.typeLabel, existing.typeLabel.id),
    pricePerNightIdr: toClampedInt(b.pricePerNightIdr, existing.pricePerNightIdr, 0, 500000000),
    capacity: toClampedInt(b.capacity, existing.capacity, 1, 20),
    imageUrl: resolvedCover,
    gallery,
    summary: sanitizeLocalized(b.summary ?? existing.summary, existing.summary.id),
    amenities: b.amenities ? sanitizeStringArray(b.amenities) : existing.amenities,
    mealsIncluded:
      typeof b.mealsIncluded === 'boolean' ? b.mealsIncluded : existing.mealsIncluded,
    checkInOut:
      typeof b.checkInOut === 'string' ? b.checkInOut.trim().slice(0, 60) : existing.checkInOut,
    distanceNote:
      typeof b.distanceNote === 'string'
        ? b.distanceNote.trim().slice(0, 120)
        : existing.distanceNote,
  };
  store.catalog.homestays[idx] = updated;
  persistStore();
  res.json(updated);
});

app.delete('/api/admin/homestays/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const before = store.catalog.homestays.length;
  store.catalog.homestays = store.catalog.homestays.filter((h) => h.id !== id);
  if (store.catalog.homestays.length === before) {
    res.status(404).json({ error: 'Accommodation not found' });
    return;
  }
  persistStore();
  res.json({ ok: true });
});

// Protected Admin Snorkeling & Diving CRUD
app.post('/api/admin/diving', requireAdmin, (req, res) => {
  const b = req.body as Record<string, unknown>;
  const title = sanitizeLocalized(b.title, 'New Snorkeling / Diving Package');
  const diveType = sanitizeDiveType(b.diveType, 'fundive');
  const coverUrl = sanitizeImageUrl(
    b.imageUrl,
    '/src/assets/images/diving_manta_coral_reef_1797865957885.jpg'
  );
  const gallery = sanitizeImageArray(b.gallery, coverUrl);
  const resolvedCover = gallery[0] ?? coverUrl;
  const newDive: DivingPackage = {
    id: `dive-${crypto.randomUUID().slice(0, 8)}`,
    diveType,
    title,
    site: typeof b.site === 'string' && b.site.trim() ? b.site.trim() : 'Dampier Strait',
    level:
      typeof b.level === 'string' && b.level.trim() ? b.level.trim() : 'Open Water / Advanced',
    divesCount: toClampedInt(b.divesCount, 2, 1, 30),
    maxDepthMeters: toClampedInt(b.maxDepthMeters, diveType === 'snorkeling' ? 5 : 24, 1, 50),
    priceIdr: toClampedInt(b.priceIdr, 0, 0, 500000000),
    imageUrl: resolvedCover,
    gallery,
    summary: sanitizeLocalized(b.summary, title.en),
    highlights: sanitizeStringArray(b.highlights),
    includes: sanitizeStringArray(b.includes),
    gearIncluded: Boolean(b.gearIncluded ?? true),
    durationLabel: b.durationLabel
      ? sanitizeLocalized(b.durationLabel, '1 Hari')
      : undefined,
  };
  store.catalog.diving.push(newDive);
  persistStore();
  res.status(201).json(newDive);
});

app.put('/api/admin/diving/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const idx = store.catalog.diving.findIndex((d) => d.id === id);
  if (idx === -1) {
    res.status(404).json({ error: 'Snorkeling / diving package not found' });
    return;
  }
  const existing = store.catalog.diving[idx];
  const b = req.body as Record<string, unknown>;
  const coverUrl = sanitizeImageUrl(b.imageUrl, existing.imageUrl);
  const gallery = b.gallery !== undefined
    ? sanitizeImageArray(b.gallery, coverUrl)
    : sanitizeImageArray(existing.gallery, coverUrl);
  const resolvedCover = gallery.includes(coverUrl) ? coverUrl : gallery[0] ?? coverUrl;
  const updated: DivingPackage = {
    ...existing,
    diveType: sanitizeDiveType(b.diveType, existing.diveType),
    title: sanitizeLocalized(b.title ?? existing.title, existing.title.id),
    site: typeof b.site === 'string' && b.site.trim() ? b.site.trim() : existing.site,
    level: typeof b.level === 'string' && b.level.trim() ? b.level.trim() : existing.level,
    divesCount: toClampedInt(b.divesCount, existing.divesCount, 1, 30),
    maxDepthMeters: toClampedInt(b.maxDepthMeters, existing.maxDepthMeters, 1, 50),
    priceIdr: toClampedInt(b.priceIdr, existing.priceIdr, 0, 500000000),
    imageUrl: resolvedCover,
    gallery,
    summary: sanitizeLocalized(b.summary ?? existing.summary, existing.summary.id),
    highlights: b.highlights ? sanitizeStringArray(b.highlights) : existing.highlights,
    includes: b.includes ? sanitizeStringArray(b.includes) : existing.includes,
    gearIncluded: typeof b.gearIncluded === 'boolean' ? b.gearIncluded : existing.gearIncluded,
    durationLabel: b.durationLabel
      ? sanitizeLocalized(b.durationLabel, existing.durationLabel?.id ?? '1 Hari')
      : existing.durationLabel,
  };
  store.catalog.diving[idx] = updated;
  persistStore();
  res.json(updated);
});

app.delete('/api/admin/diving/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const before = store.catalog.diving.length;
  store.catalog.diving = store.catalog.diving.filter((d) => d.id !== id);
  if (store.catalog.diving.length === before) {
    res.status(404).json({ error: 'Diving package not found' });
    return;
  }
  persistStore();
  res.json({ ok: true });
});

// Protected Admin Popup Promo Update
app.put('/api/admin/promo', requireAdmin, (req, res) => {
  const b = req.body as Record<string, unknown>;
  const existing = store.catalog.promo;
  const candidateTripId =
    typeof b.tripId === 'string' && b.tripId.trim() ? b.tripId.trim() : existing.tripId;
  const resolvedTripId =
    store.catalog.trips.length === 0
      ? ''
      : store.catalog.trips.some((t) => t.id === candidateTripId)
        ? candidateTripId
        : store.catalog.trips[0].id;
  const updated: PopupPromo = {
    enabled: typeof b.enabled === 'boolean' ? b.enabled : existing.enabled,
    tripId: resolvedTripId,
    title: sanitizeLocalized(b.title ?? existing.title, existing.title.id),
    subtitle: sanitizeLocalized(b.subtitle ?? existing.subtitle, existing.subtitle.id),
    discountPercent: toClampedInt(b.discountPercent, existing.discountPercent, 0, 50),
    validUntil:
      typeof b.validUntil === 'string' && isValidIsoDate(b.validUntil)
        ? b.validUntil
        : existing.validUntil,
    imageUrl: sanitizeImageUrl(b.imageUrl, existing.imageUrl),
    ctaLabel: sanitizeLocalized(b.ctaLabel ?? existing.ctaLabel, existing.ctaLabel.id),
  };
  store.catalog.promo = updated;
  persistStore();
  res.json(updated);
});

async function startServer() {
  // Always return JSON 404 for unknown API routes in both dev and production
  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`travelespapua.com server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
