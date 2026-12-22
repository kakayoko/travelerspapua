import { type ChangeEvent, type FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BedDouble,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Edit2,
  Eye,
  EyeOff,
  ImagePlus,
  Images,
  Lock,
  LogOut,
  MapPin,
  Megaphone,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Star,
  Trash2,
  TrendingUp,
  Waves,
  X,
} from 'lucide-react';
import type {
  AccommodationType,
  AdminAuthStatus,
  Booking,
  BookingStatus,
  CatalogData,
  DiveType,
  DivingPackage,
  Homestay,
  Language,
  PopupPromo,
  TripPackage,
} from '../types';
import { TRANSLATIONS } from '../data/translations';
import { formatIdr, formatUsd } from '../utils/booking';
import { ResilientImage } from './ResilientImage';

type AdminTab = 'bookings' | 'trips' | 'homestays' | 'diving' | 'promo';

interface AdminPanelProps {
  catalog: CatalogData;
  language: Language;
  token: string | null;
  onTokenChange: (token: string | null) => void;
  onCatalogUpdated: (catalog: CatalogData) => void;
  onBackToSite: () => void;
}

function emptyLocalized(val = '') {
  return { id: val, en: val, de: val, ja: val };
}

async function readJsonSafe<T>(res: Response): Promise<T | null> {
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function parseLines(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

function normalizeGallery(imageUrl: string, gallery?: string[]): string[] {
  const list = [imageUrl, ...(Array.isArray(gallery) ? gallery : [])];
  const out: string[] = [];
  for (const item of list) {
    const trimmed = typeof item === 'string' ? item.trim() : '';
    if (trimmed && isSafeImageUrl(trimmed) && !out.includes(trimmed)) {
      out.push(trimmed);
    }
    if (out.length >= 8) break;
  }
  return out;
}

const ACCOMMODATION_TYPE_LABELS: Record<AccommodationType, string> = {
  homestay: 'Homestay',
  resort: 'Resort',
  penginapan: 'Penginapan',
};

const DIVE_TYPE_LABELS: Record<DiveType, string> = {
  snorkeling: 'Snorkeling',
  fundive: 'Fun Dive',
  course: 'Kursus',
  liveaboard: 'Liveaboard',
};

interface GalleryEditorProps {
  coverUrl: string;
  gallery: string[];
  uploading: boolean;
  isId: boolean;
  onUploadFile: (file: File | undefined, onSuccess: (url: string) => void) => void;
  onChange: (nextCover: string, nextGallery: string[]) => void;
  onInvalidUrl: () => void;
}

function GalleryEditor({
  coverUrl,
  gallery,
  uploading,
  isId,
  onUploadFile,
  onChange,
  onInvalidUrl,
}: GalleryEditorProps) {
  const [urlInput, setUrlInput] = useState('');
  const normalized = normalizeGallery(coverUrl, gallery);
  const atLimit = normalized.length >= 8;

  const addUrl = () => {
    const trimmed = urlInput.trim();
    if (!isSafeImageUrl(trimmed)) {
      onInvalidUrl();
      return;
    }
    if (normalized.includes(trimmed) || atLimit) {
      setUrlInput('');
      return;
    }
    const next = [...normalized, trimmed];
    onChange(coverUrl && normalized.includes(coverUrl) ? coverUrl : next[0], next);
    setUrlInput('');
  };

  const removePhoto = (target: string) => {
    const next = normalized.filter((u) => u !== target);
    const nextCover = coverUrl === target ? next[0] || '' : coverUrl;
    onChange(nextCover, next);
  };

  const setAsCover = (target: string) => {
    const next = [target, ...normalized.filter((u) => u !== target)];
    onChange(target, next);
  };

  return (
    <div className="space-y-2.5 rounded-xl border border-[#d4e5e2] bg-[#f8fbfa] p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#062844]">
          {isId
            ? `Galeri Foto (${normalized.length}/8)`
            : `Photo Gallery (${normalized.length}/8)`}
        </span>
        <label
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#0a7e8c] bg-white px-3 py-1.5 text-xs font-semibold text-[#0a7e8c] hover:bg-[#e0f2f4] ${
            atLimit || uploading ? 'pointer-events-none opacity-50' : ''
          }`}
        >
          <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
          {uploading ? 'Uploading...' : isId ? 'Upload Foto' : 'Upload Photo'}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            disabled={atLimit || uploading}
            onChange={(e: ChangeEvent<HTMLInputElement>) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              onUploadFile(file, (url) => {
                const next = normalizeGallery(coverUrl || url, [...normalized, url]);
                onChange(coverUrl || url, next);
              });
            }}
          />
        </label>
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={urlInput}
          disabled={atLimit}
          onChange={(e) => setUrlInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addUrl();
            }
          }}
          placeholder={
            isId
              ? 'Atau tempel URL foto (https://... atau /assets/...)'
              : 'Or paste image URL (https://... or /assets/...)'
          }
          className="min-w-0 flex-1 rounded-lg border border-[#c3d9d5] bg-white px-3 py-1.5 text-xs"
        />
        <button
          type="button"
          disabled={atLimit || !urlInput.trim()}
          onClick={addUrl}
          className="rounded-lg border border-[#c3d9d5] bg-white px-3 py-1.5 text-xs font-semibold text-[#062844] hover:bg-[#edf5f4] disabled:opacity-50"
        >
          {isId ? 'Tambah' : 'Add'}
        </button>
      </div>

      {normalized.length > 0 && (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {normalized.map((imgUrl, idx) => {
            const isCover = imgUrl === coverUrl || (idx === 0 && !normalized.includes(coverUrl));
            return (
              <div
                key={`${imgUrl}-${idx}`}
                className={`group relative overflow-hidden rounded-lg border bg-white ${
                  isCover ? 'border-[#14845b] ring-1 ring-[#14845b]/40' : 'border-[#d4e5e2]'
                }`}
              >
                <div className="h-16 w-full">
                  <ResilientImage
                    src={imgUrl}
                    alt={`Photo ${idx + 1}`}
                    className="h-full w-full object-cover"
                    fallbackLabel={`${idx + 1}`}
                  />
                </div>
                <div className="flex items-center justify-between gap-1 px-1.5 py-1 text-[10px]">
                  <button
                    type="button"
                    onClick={() => setAsCover(imgUrl)}
                    className={`inline-flex items-center gap-0.5 font-semibold ${
                      isCover ? 'text-[#14845b]' : 'text-[#4a6572] hover:text-[#062844]'
                    }`}
                  >
                    <Star className="h-2.5 w-2.5" aria-hidden="true" />
                    {isCover ? 'Cover' : 'Set'}
                  </button>
                  <button
                    type="button"
                    onClick={() => removePhoto(imgUrl)}
                    aria-label={isId ? 'Hapus foto' : 'Remove photo'}
                    className="rounded p-0.5 text-[#4a6572] hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-2.5 w-2.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function AdminPanel({
  catalog,
  language,
  token,
  onTokenChange,
  onCatalogUpdated,
  onBackToSite,
}: AdminPanelProps) {
  const t = TRANSLATIONS[language];
  const [authStatus, setAuthStatus] = useState<AdminAuthStatus | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [tab, setTab] = useState<AdminTab>('bookings');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState<'all' | BookingStatus>('all');
  const [refreshing, setRefreshing] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [uploading, setUploading] = useState(false);

  // Modal Editors
  const [editingTrip, setEditingTrip] = useState<TripPackage | null>(null);
  const [isNewTrip, setIsNewTrip] = useState(false);
  const [editingHomestay, setEditingHomestay] = useState<Homestay | null>(null);
  const [isNewHomestay, setIsNewHomestay] = useState(false);
  const [amenitiesDraft, setAmenitiesDraft] = useState('');
  const [editingDive, setEditingDive] = useState<DivingPackage | null>(null);
  const [isNewDive, setIsNewDive] = useState(false);
  const [diveHighlightsDraft, setDiveHighlightsDraft] = useState('');
  const [diveIncludesDraft, setDiveIncludesDraft] = useState('');
  const [promoDraft, setPromoDraft] = useState<PopupPromo>(catalog.promo);

  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setPromoDraft(catalog.promo);
  }, [catalog.promo]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = (type: 'ok' | 'err', text: string) => {
    setFeedback({ type, text });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setFeedback(null), 4000);
  };

  const isId = language === 'id';

  const handleUnauthorized = (res: Response): boolean => {
    if (res.status === 401) {
      onTokenChange(null);
      setAuthError(
        isId
          ? 'Sesi admin berakhir. Silakan masuk kembali.'
          : 'Admin session expired. Please sign in again.'
      );
      return true;
    }
    return false;
  };

  const fetchAuthStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/status');
      if (res.ok) {
        const data = (await res.json()) as AdminAuthStatus;
        setAuthStatus(data);
      }
    } catch {
      setAuthError(
        isId
          ? 'Tidak dapat memeriksa status autentikasi server.'
          : 'Unable to check server authentication status.'
      );
    }
  }, [isId]);

  const refreshCatalog = useCallback(async () => {
    const res = await fetch('/api/catalog');
    if (res.ok) {
      const data = (await res.json()) as CatalogData;
      onCatalogUpdated(data);
    }
  }, [onCatalogUpdated]);

  const fetchBookings = useCallback(
    async (activeToken: string) => {
      try {
        const res = await fetch('/api/admin/bookings', {
          headers: { Authorization: `Bearer ${activeToken}` },
        });
        if (res.status === 401) {
          onTokenChange(null);
          return;
        }
        if (res.ok) {
          const data = (await res.json()) as Booking[];
          setBookings(data);
        }
      } catch {
        showToast('err', isId ? 'Gagal memuat daftar booking.' : 'Could not load bookings.');
      }
    },
    [onTokenChange, isId]
  );

  useEffect(() => {
    fetchAuthStatus();
  }, [fetchAuthStatus]);

  useEffect(() => {
    if (token) {
      fetchBookings(token);
    }
  }, [token, fetchBookings]);

  const hasOpenEditorModal = Boolean(editingTrip || editingHomestay || editingDive);
  useEffect(() => {
    if (!hasOpenEditorModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setEditingTrip(null);
        setEditingHomestay(null);
        setEditingDive(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [hasOpenEditorModal]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!authStatus) return;

    if (authStatus.needsSetup) {
      if (password.length < 6) {
        setAuthError(
          isId
            ? 'Kata sandi minimal 6 karakter.'
            : 'Password must be at least 6 characters.'
        );
        return;
      }
      if (password !== confirmPassword) {
        setAuthError(
          isId
            ? 'Konfirmasi kata sandi tidak cocok.'
            : 'Passwords do not match.'
        );
        return;
      }
    }

    setAuthLoading(true);
    try {
      const endpoint = authStatus.needsSetup ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await readJsonSafe<{ token?: string; error?: string }>(res);
      if (!res.ok || !data?.token) {
        if (res.status === 403 || res.status === 409) {
          await fetchAuthStatus();
        }
        if (res.status === 401) {
          setAuthError(isId ? 'Kata sandi admin salah.' : data?.error || 'Invalid admin password.');
        } else if (res.status === 429) {
          setAuthError(
            isId
              ? 'Terlalu banyak percobaan gagal. Silakan tunggu beberapa menit.'
              : data?.error || 'Too many failed attempts. Please try again later.'
          );
        } else {
          setAuthError(
            data?.error || (isId ? 'Autentikasi gagal.' : 'Authentication failed.')
          );
        }
        return;
      }
      onTokenChange(data.token);
      setPassword('');
      setConfirmPassword('');
      await fetchAuthStatus();
    } catch {
      setAuthError(
        isId
          ? 'Terjadi gangguan jaringan saat masuk.'
          : 'Network error while signing in.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    onTokenChange(null);
    setBookings([]);
  };

  const handleImageUpload = async (
    file: File | undefined,
    onUploaded: (url: string) => void
  ) => {
    if (!file || !token) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      showToast(
        'err',
        isId ? 'Pilih file gambar PNG, JPEG, atau WebP.' : 'Please select a PNG, JPEG, or WebP image.'
      );
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      showToast(
        'err',
        isId ? 'Ukuran gambar maksimal 4 MB.' : 'Image size must be 4 MB or smaller.'
      );
      return;
    }
    setUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Read failed'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ dataUrl }),
      });
      if (handleUnauthorized(res)) return;
      const data = await readJsonSafe<{ url?: string; error?: string }>(res);
      if (!res.ok || !data?.url) {
        showToast(
          'err',
          data?.error || (isId ? 'Unggah gambar gagal.' : 'Image upload failed.')
        );
        return;
      }
      onUploaded(data.url);
      showToast('ok', isId ? 'Gambar berhasil diunggah.' : 'Image uploaded successfully.');
    } catch {
      showToast('err', isId ? 'Gagal mengunggah gambar.' : 'Failed to upload image.');
    } finally {
      setUploading(false);
    }
  };

  const handleUpdateBookingStatus = async (id: string, status: BookingStatus) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/bookings/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (handleUnauthorized(res)) return;
      if (res.ok) {
        setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
        showToast(
          'ok',
          isId ? `Status booking diubah ke ${status}.` : `Booking marked as ${status}.`
        );
      } else {
        const err = await readJsonSafe<{ error?: string }>(res);
        showToast(
          'err',
          err?.error || (isId ? 'Gagal memperbarui status booking.' : 'Failed to update booking status.')
        );
      }
    } catch {
      showToast(
        'err',
        isId ? 'Gagal memperbarui status booking.' : 'Failed to update booking status.'
      );
    }
  };

  const handleDeleteBooking = async (id: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/bookings/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (handleUnauthorized(res)) return;
      if (res.ok) {
        setBookings((prev) => prev.filter((b) => b.id !== id));
        showToast('ok', isId ? 'Booking dihapus.' : 'Booking removed.');
      } else {
        const err = await readJsonSafe<{ error?: string }>(res);
        showToast('err', err?.error || (isId ? 'Gagal menghapus booking.' : 'Failed to remove booking.'));
      }
    } catch {
      showToast('err', isId ? 'Gagal menghapus booking.' : 'Failed to remove booking.');
    }
  };

  const handleSaveTrip = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || !editingTrip) return;
    const method = isNewTrip ? 'POST' : 'PUT';
    const url = isNewTrip
      ? '/api/admin/trips'
      : `/api/admin/trips/${encodeURIComponent(editingTrip.id)}`;
    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editingTrip),
      });
      if (handleUnauthorized(res)) return;
      if (res.ok) {
        await refreshCatalog();
        setEditingTrip(null);
        showToast(
          'ok',
          isId
            ? isNewTrip
              ? 'Paket trip berhasil ditambahkan.'
              : 'Paket trip berhasil diperbarui.'
            : isNewTrip
              ? 'Trip package added.'
              : 'Trip package updated.'
        );
      } else {
        const err = await readJsonSafe<{ error?: string }>(res);
        showToast('err', err?.error || (isId ? 'Gagal menyimpan paket trip.' : 'Could not save trip package.'));
      }
    } catch {
      showToast('err', isId ? 'Gagal menyimpan paket trip.' : 'Could not save trip package.');
    }
  };

  const handleDeleteTrip = async (id: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/trips/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (handleUnauthorized(res)) return;
      if (res.ok) {
        await refreshCatalog();
        showToast('ok', isId ? 'Paket trip dihapus.' : 'Trip package deleted.');
      } else {
        const err = await readJsonSafe<{ error?: string }>(res);
        showToast('err', err?.error || (isId ? 'Gagal menghapus paket trip.' : 'Could not delete trip package.'));
      }
    } catch {
      showToast('err', isId ? 'Gagal menghapus paket trip.' : 'Could not delete trip package.');
    }
  };

  const handleSaveHomestay = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || !editingHomestay) return;
    const gallery = normalizeGallery(editingHomestay.imageUrl, editingHomestay.gallery);
    const payload: Homestay = {
      ...editingHomestay,
      imageUrl: gallery[0] || editingHomestay.imageUrl,
      gallery,
      amenities: parseLines(amenitiesDraft),
    };
    const method = isNewHomestay ? 'POST' : 'PUT';
    const url = isNewHomestay
      ? '/api/admin/homestays'
      : `/api/admin/homestays/${encodeURIComponent(editingHomestay.id)}`;
    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (handleUnauthorized(res)) return;
      if (res.ok) {
        await refreshCatalog();
        setEditingHomestay(null);
        showToast(
          'ok',
          isId
            ? isNewHomestay
              ? 'Akomodasi berhasil ditambahkan.'
              : 'Akomodasi berhasil diperbarui.'
            : isNewHomestay
              ? 'Accommodation added.'
              : 'Accommodation updated.'
        );
      } else {
        const err = await readJsonSafe<{ error?: string }>(res);
        showToast('err', err?.error || (isId ? 'Gagal menyimpan akomodasi.' : 'Could not save accommodation.'));
      }
    } catch {
      showToast('err', isId ? 'Gagal menyimpan akomodasi.' : 'Could not save accommodation.');
    }
  };

  const handleDeleteHomestay = async (id: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/homestays/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (handleUnauthorized(res)) return;
      if (res.ok) {
        await refreshCatalog();
        showToast('ok', isId ? 'Akomodasi dihapus.' : 'Accommodation deleted.');
      } else {
        const err = await readJsonSafe<{ error?: string }>(res);
        showToast('err', err?.error || (isId ? 'Gagal menghapus akomodasi.' : 'Could not delete accommodation.'));
      }
    } catch {
      showToast('err', isId ? 'Gagal menghapus akomodasi.' : 'Could not delete accommodation.');
    }
  };

  const handleSaveDive = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || !editingDive) return;
    const gallery = normalizeGallery(editingDive.imageUrl, editingDive.gallery);
    const payload: DivingPackage = {
      ...editingDive,
      imageUrl: gallery[0] || editingDive.imageUrl,
      gallery,
      highlights: parseLines(diveHighlightsDraft),
      includes: parseLines(diveIncludesDraft),
    };
    const method = isNewDive ? 'POST' : 'PUT';
    const url = isNewDive
      ? '/api/admin/diving'
      : `/api/admin/diving/${encodeURIComponent(editingDive.id)}`;
    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (handleUnauthorized(res)) return;
      if (res.ok) {
        await refreshCatalog();
        setEditingDive(null);
        showToast(
          'ok',
          isId
            ? isNewDive
              ? 'Paket diving berhasil ditambahkan.'
              : 'Paket diving berhasil diperbarui.'
            : isNewDive
              ? 'Diving package added.'
              : 'Diving package updated.'
        );
      } else {
        const err = await readJsonSafe<{ error?: string }>(res);
        showToast(
          'err',
          err?.error || (isId ? 'Gagal menyimpan paket diving.' : 'Could not save diving package.')
        );
      }
    } catch {
      showToast(
        'err',
        isId ? 'Gagal menyimpan paket diving.' : 'Could not save diving package.'
      );
    }
  };

  const handleDeleteDive = async (id: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/diving/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (handleUnauthorized(res)) return;
      if (res.ok) {
        await refreshCatalog();
        showToast('ok', isId ? 'Paket diving dihapus.' : 'Diving package deleted.');
      } else {
        const err = await readJsonSafe<{ error?: string }>(res);
        showToast(
          'err',
          err?.error || (isId ? 'Gagal menghapus paket diving.' : 'Could not delete diving package.')
        );
      }
    } catch {
      showToast(
        'err',
        isId ? 'Gagal menghapus paket diving.' : 'Could not delete diving package.'
      );
    }
  };

  const handleSavePromo = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      const res = await fetch('/api/admin/promo', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(promoDraft),
      });
      if (handleUnauthorized(res)) return;
      if (res.ok) {
        await refreshCatalog();
        showToast(
          'ok',
          isId ? 'Pengaturan popup promo disimpan.' : 'Promo popup settings saved.'
        );
      } else {
        showToast(
          'err',
          isId ? 'Gagal menyimpan popup promo.' : 'Failed to save promo popup.'
        );
      }
    } catch {
      showToast(
        'err',
        isId ? 'Gagal menyimpan popup promo.' : 'Failed to save promo popup.'
      );
    }
  };

  const handleRefresh = async () => {
    if (!token || refreshing) return;
    setRefreshing(true);
    try {
      await Promise.all([fetchBookings(token), refreshCatalog()]);
      showToast('ok', isId ? 'Data terbaru berhasil dimuat.' : 'Latest data refreshed.');
    } catch {
      showToast('err', isId ? 'Gagal menyegarkan data.' : 'Failed to refresh data.');
    } finally {
      setRefreshing(false);
    }
  };

  // Unauthenticated View (Modern Split Login / First-Run Setup)
  if (!token) {
    return (
      <main className="flex min-h-[calc(100vh-4rem)] flex-col justify-center bg-[#f3f7f6] px-4 py-10 sm:px-6 sm:py-14">
        <div className="mx-auto w-full max-w-4xl">
          <button
            type="button"
            onClick={onBackToSite}
            className="mb-5 inline-flex w-fit items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-[#0a7e8c] transition-colors hover:bg-white hover:text-[#062844]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            {t.admin.backToSite}
          </button>

          <div className="grid overflow-hidden rounded-2xl border border-[#d4e5e2] bg-white shadow-sm md:grid-cols-12">
            {/* Left Editorial Brand Panel */}
            <div className="relative hidden flex-col justify-between overflow-hidden bg-[#062844] p-8 text-white md:col-span-5 md:flex">
              <ResilientImage
                src="/src/assets/images/hero_raja_ampat_wayag_1797865956252.jpg"
                alt="Raja Ampat Wayag lagoon"
                className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
                fallbackLabel="Raja Ampat"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#041b30]/95 via-[#062844]/75 to-[#062844]/65"
                aria-hidden="true"
              />
              <div className="relative z-10">
                <p className="text-xs font-medium tracking-wide text-[#a7f3d0]">
                  travelespapua.com
                </p>
                <h2 className="mt-3 font-display text-2xl font-semibold leading-snug text-white">
                  {isId ? 'Pusat Pengelolaan Raja Ampat' : 'Raja Ampat Operations Console'}
                </h2>
                <p className="mt-2.5 text-xs leading-relaxed text-[#d7eff0]">
                  {isId
                    ? 'Kelola pesanan tamu, paket trip, akomodasi, snorkeling & diving, serta promo dalam satu panel terpadu.'
                    : 'Manage guest bookings, curated trips, stays, snorkeling & diving, and promotions in one workspace.'}
                </p>
              </div>
              <div className="relative z-10 space-y-2 border-t border-white/15 pt-5 text-xs text-[#e2f2f5]">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#a7f3d0]" aria-hidden="true" />
                  <span>
                    {isId ? 'Akses aman dengan sesi terenkripsi' : 'Protected session authentication'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <CalendarCheck className="h-3.5 w-3.5 shrink-0 text-[#a7f3d0]" aria-hidden="true" />
                  <span>
                    {isId ? 'Pantau & konfirmasi booking langsung' : 'Review & confirm bookings in real time'}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Login Form */}
            <div className="flex flex-col justify-center p-6 sm:p-8 md:col-span-7 md:p-10">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf6f5] text-[#062844]">
                <Lock className="h-4.5 w-4.5" aria-hidden="true" />
              </div>
              <h1 className="mt-4 font-display text-2xl font-semibold leading-tight text-[#062844]">
                {t.admin.portalTitle}
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4a6572]">
                {authStatus?.needsSetup ? t.admin.setupSubtitle : t.admin.loginSubtitle}
              </p>

              <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-semibold text-[#062844]"
                  >
                    {t.admin.passwordLabel}
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete={authStatus?.needsSetup ? 'new-password' : 'current-password'}
                      placeholder={isId ? 'Masukkan kata sandi admin' : 'Enter admin password'}
                      className="w-full rounded-lg border border-[#c3d9d5] bg-[#fbfdfd] py-2.5 pl-3.5 pr-10 text-sm text-[#173142] placeholder:text-[#7a929e] transition-colors focus:border-[#0a7e8c] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0a7e8c]/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword
                          ? isId
                            ? 'Sembunyikan kata sandi'
                            : 'Hide password'
                          : isId
                            ? 'Tampilkan kata sandi'
                            : 'Show password'
                      }
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-[#4a6572] transition-colors hover:bg-[#edf5f4] hover:text-[#062844]"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                {authStatus?.needsSetup && (
                  <div>
                    <label
                      htmlFor="admin-confirm-password"
                      className="block text-xs font-semibold text-[#062844]"
                    >
                      {t.admin.confirmPasswordLabel}
                    </label>
                    <input
                      id="admin-confirm-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      autoComplete="new-password"
                      className="mt-1.5 w-full rounded-lg border border-[#c3d9d5] bg-[#fbfdfd] px-3.5 py-2.5 text-sm text-[#173142] focus:border-[#0a7e8c] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0a7e8c]/20"
                    />
                  </div>
                )}

                {authStatus?.envManaged && (
                  <p className="rounded-lg border border-[#d4e5e2] bg-[#f4f9f8] px-3.5 py-2.5 text-xs leading-relaxed text-[#365160]">
                    {isId
                      ? 'Kata sandi admin dikelola melalui Secret server (ADMIN_PASSWORD). Jika perlu memeriksa atau mengubahnya, buka menu Settings → Secrets.'
                      : 'Admin password is managed by the server secret (ADMIN_PASSWORD). Check or update it in Settings → Secrets.'}
                  </p>
                )}

                {authError && (
                  <div
                    className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-800"
                    role="alert"
                  >
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{authError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authLoading || !authStatus}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#062844] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0a3673] disabled:opacity-60"
                >
                  {authLoading
                    ? isId
                      ? 'Memverifikasi...'
                      : 'Signing in...'
                    : authStatus?.needsSetup
                      ? t.admin.setupButton
                      : t.admin.loginButton}
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const pendingCount = bookings.filter((b) => b.status === 'pending').length;
  const confirmedCount = bookings.filter((b) => b.status === 'confirmed').length;
  const cancelledCount = bookings.filter((b) => b.status === 'cancelled').length;
  const confirmedRevenueIdr = bookings
    .filter((b) => b.status === 'confirmed')
    .reduce((sum, b) => sum + (b.totalIdr || 0), 0);

  const normalizedSearch = bookingSearch.trim().toLowerCase();
  const filteredBookings = bookings.filter((bk) => {
    if (bookingStatusFilter !== 'all' && bk.status !== bookingStatusFilter) return false;
    if (!normalizedSearch) return true;
    const haystack = [
      bk.code,
      bk.guestName,
      bk.email,
      bk.phone,
      bk.itemTitle,
      bk.category,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedSearch);
  });

  const navItems: {
    key: AdminTab;
    label: string;
    count?: number;
    icon: typeof CalendarCheck;
  }[] = [
    { key: 'bookings', label: t.admin.tabBookings, count: bookings.length, icon: CalendarCheck },
    { key: 'trips', label: t.admin.tabTrips, count: catalog.trips.length, icon: MapPin },
    { key: 'homestays', label: t.admin.tabHomestays, count: catalog.homestays.length, icon: BedDouble },
    { key: 'diving', label: t.admin.tabDiving, count: catalog.diving.length, icon: Waves },
    {
      key: 'promo',
      label: t.admin.tabPromo,
      count: promoDraft.enabled ? 1 : 0,
      icon: Megaphone,
    },
  ];

  const activeNavMeta = navItems.find((n) => n.key === tab) || navItems[0];
  const tabSubtitle: Record<AdminTab, string> = isId
    ? {
        bookings: 'Pantau reservasi masuk, ubah status konfirmasi, dan kelola data tamu.',
        trips: 'Kelola daftar paket ekspedisi dan rute unggulan Raja Ampat.',
        homestays: 'Atur homestay, resort, dan penginapan beserta galeri foto & fasilitas.',
        diving: 'Kelola paket snorkeling, fun dive, kursus, dan liveaboard.',
        promo: 'Atur tampilan banner dan popup penawaran khusus yang tampil ke pengunjung.',
      }
    : {
        bookings: 'Review incoming reservations, update status, and manage guest records.',
        trips: 'Manage curated expedition packages and island routes.',
        homestays: 'Maintain homestays, resorts, and guesthouses with photos and amenities.',
        diving: 'Manage snorkeling, fun dive, certification courses, and liveaboards.',
        promo: 'Configure the promotional banner and popup shown to site visitors.',
      };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#f3f7f6] lg:flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-[#d4e5e2] bg-white lg:flex">
        <div className="border-b border-[#e8f1ef] px-5 py-5">
          <p className="text-[11px] font-medium text-[#0a7e8c]">travelespapua.com</p>
          <p className="mt-0.5 font-display text-base font-semibold text-[#062844]">
            {isId ? 'Panel Admin' : 'Admin Console'}
          </p>
        </div>

        <nav
          className="flex flex-1 flex-col gap-1 p-3"
          role="tablist"
          aria-label="Admin sections"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setTab(item.key)}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#062844] text-white shadow-xs'
                    : 'text-[#365160] hover:bg-[#edf5f4] hover:text-[#062844]'
                }`}
              >
                <span className="inline-flex min-w-0 items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? 'text-[#a7f3d0]' : 'text-[#5b7683]'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.count === 'number' && (
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      active ? 'text-white/80' : 'text-[#6c8490]'
                    }`}
                  >
                    {item.key === 'promo'
                      ? promoDraft.enabled
                        ? isId
                          ? 'On'
                          : 'On'
                        : 'Off'
                      : item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="space-y-1.5 border-t border-[#e8f1ef] p-3">
          <button
            type="button"
            onClick={onBackToSite}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[#365160] transition-colors hover:bg-[#edf5f4] hover:text-[#062844]"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t.admin.backToSite}</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-red-700 transition-colors hover:bg-red-50"
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t.admin.logoutButton}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <main className="min-w-0 flex-1">
        {/* Top Context Header */}
        <div className="border-b border-[#d4e5e2] bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs text-[#4a6572]">
                <span>Dashboard</span>
                <span aria-hidden="true">/</span>
                <span className="font-medium text-[#062844]">{activeNavMeta.label}</span>
              </div>
              <h1 className="mt-0.5 font-display text-xl font-semibold text-[#062844] sm:text-2xl">
                {activeNavMeta.label}
              </h1>
              <p className="mt-0.5 text-xs text-[#4a6572]">{tabSubtitle[tab]}</p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={handleRefresh}
                disabled={refreshing}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#c3d9d5] bg-white px-3 text-xs font-semibold text-[#062844] transition-colors hover:bg-[#edf5f4] disabled:opacity-60 whitespace-nowrap"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>{isId ? 'Segarkan' : 'Refresh'}</span>
              </button>

              <button
                type="button"
                onClick={onBackToSite}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#c3d9d5] bg-white px-3 text-xs font-semibold text-[#062844] transition-colors hover:bg-[#edf5f4] lg:hidden whitespace-nowrap"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isId ? 'Situs' : 'Site'}</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50 lg:hidden whitespace-nowrap"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.admin.logoutButton}</span>
              </button>
            </div>
          </div>

          {/* Mobile / Tablet Tab Bar */}
          <div
            className="mt-4 flex gap-1.5 overflow-x-auto pb-0.5 lg:hidden"
            role="tablist"
            aria-label="Admin sections mobile"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.key;
              return (
                <button
                  key={item.key}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setTab(item.key)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#062844] text-white'
                      : 'border border-[#d4e5e2] bg-[#f6faf9] text-[#365160] hover:bg-[#e8f2f0]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.key !== 'promo' && typeof item.count === 'number' && (
                    <span
                      className={`font-mono text-[10px] tabular-nums ${
                        active ? 'text-white/80' : 'text-[#6c8490]'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mx-auto max-w-5xl px-3 py-4 sm:px-5 sm:py-5 lg:px-6">
          {/* Feedback Toast Banner */}
          {feedback && (
            <div
              role="status"
              className={`mb-4 flex items-center justify-between gap-2.5 rounded-lg border px-3.5 py-2.5 text-xs font-medium ${
                feedback.type === 'ok'
                  ? 'border-[#cde5da] bg-[#f2faf6] text-[#0f6b49]'
                  : 'border-red-200 bg-red-50 text-red-800'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                {feedback.type === 'ok' ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
                {feedback.text}
              </span>
              <button
                type="button"
                onClick={() => setFeedback(null)}
                aria-label="Dismiss notification"
                className="rounded p-0.5 opacity-70 transition-opacity hover:opacity-100"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}

          {/* Bookings Overview: Compact KPIs + Filterable Table */}
      {tab === 'bookings' && (
        <>
          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-3">
            <div className="rounded-lg border border-[#d4e5e2] bg-white p-3 sm:p-3.5">
              <div className="flex items-center justify-between gap-1.5">
                <p className="text-[11px] font-medium text-[#4a6572]">
                  {isId ? 'Total Booking' : 'Total Bookings'}
                </p>
                <CalendarCheck className="h-3.5 w-3.5 shrink-0 text-[#5b7683]" aria-hidden="true" />
              </div>
              <p className="mt-1 font-display text-lg font-semibold text-[#062844] tabular-nums sm:text-xl">
                {bookings.length}
              </p>
              <p className="mt-0.5 text-[10px] text-[#6c8490] tabular-nums">
                {catalog.trips.length + catalog.homestays.length + catalog.diving.length}{' '}
                {isId ? 'paket tayang' : 'published listings'}
              </p>
            </div>

            <div className="rounded-lg border border-[#d4e5e2] bg-white p-3 sm:p-3.5">
              <div className="flex items-center justify-between gap-1.5">
                <p className="text-[11px] font-medium text-[#4a6572]">
                  {isId ? 'Menunggu Konfirmasi' : 'Pending Review'}
                </p>
                <Clock className="h-3.5 w-3.5 shrink-0 text-[#d97706]" aria-hidden="true" />
              </div>
              <p className="mt-1 font-display text-lg font-semibold text-[#062844] tabular-nums sm:text-xl">
                {pendingCount}
              </p>
              <p className="mt-0.5 text-[10px] text-[#6c8490]">
                {pendingCount > 0
                  ? isId
                    ? 'Perlu ditinjau admin'
                    : 'Awaiting review'
                  : isId
                    ? 'Semua tertangani'
                    : 'All caught up'}
              </p>
            </div>

            <div className="rounded-lg border border-[#d4e5e2] bg-white p-3 sm:p-3.5">
              <div className="flex items-center justify-between gap-1.5">
                <p className="text-[11px] font-medium text-[#4a6572]">
                  {isId ? 'Dikonfirmasi' : 'Confirmed'}
                </p>
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#14845b]" aria-hidden="true" />
              </div>
              <p className="mt-1 font-display text-lg font-semibold text-[#14845b] tabular-nums sm:text-xl">
                {confirmedCount}
              </p>
              <p className="mt-0.5 text-[10px] text-[#6c8490] tabular-nums">
                {cancelledCount} {isId ? 'dibatalkan' : 'cancelled'}
              </p>
            </div>

            <div className="rounded-lg border border-[#d4e5e2] bg-white p-3 sm:p-3.5">
              <div className="flex items-center justify-between gap-1.5">
                <p className="text-[11px] font-medium text-[#4a6572]">
                  {isId ? 'Omzet Dikonfirmasi' : 'Confirmed Revenue'}
                </p>
                <TrendingUp className="h-3.5 w-3.5 shrink-0 text-[#0a7e8c]" aria-hidden="true" />
              </div>
              <p className="mt-1 whitespace-nowrap font-mono text-xs font-semibold text-[#062844] tabular-nums sm:text-sm lg:text-base">
                {formatIdr(confirmedRevenueIdr)}
              </p>
              <p className="mt-0.5 font-mono text-[10px] text-[#6c8490] tabular-nums">
                {formatUsd(confirmedRevenueIdr)}
              </p>
            </div>
          </div>

          <section className="mt-4 overflow-hidden rounded-xl border border-[#d4e5e2] bg-white">
          <div className="flex flex-col gap-2.5 border-b border-[#e8f1ef] p-2.5 sm:flex-row sm:items-center sm:justify-between sm:p-3">
            <div className="flex w-full gap-0.5 overflow-x-auto rounded-lg bg-[#f3f7f6] p-1 sm:inline-flex sm:w-auto sm:gap-1">
              {(
                [
                  { key: 'all', label: isId ? 'Semua' : 'All', count: bookings.length },
                  { key: 'pending', label: 'Pending', count: pendingCount },
                  { key: 'confirmed', label: 'Confirmed', count: confirmedCount },
                  { key: 'cancelled', label: 'Cancelled', count: cancelledCount },
                ] as const
              ).map((item) => {
                const active = bookingStatusFilter === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setBookingStatusFilter(item.key)}
                    className={`rounded-md px-1.5 py-1 text-[10px] font-semibold transition-colors whitespace-nowrap sm:px-2 sm:text-[11px] ${
                      active
                        ? 'bg-white text-[#062844] shadow-xs'
                        : 'text-[#4a6572] hover:text-[#062844]'
                    }`}
                  >
                    {item.label}{' '}
                    <span className="font-mono text-[10px] opacity-75 tabular-nums">
                      ({item.count})
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-56">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6c8490]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={bookingSearch}
                onChange={(e) => setBookingSearch(e.target.value)}
                placeholder={isId ? 'Cari kode, tamu, paket...' : 'Search code, guest, package...'}
                className="h-8 w-full rounded-lg border border-[#c3d9d5] bg-[#fbfdfd] pl-7 pr-6 text-[11px] text-[#062844] placeholder:text-[#7a929e] focus:border-[#0a7e8c] focus:bg-white focus:outline-none"
              />
              {bookingSearch && (
                <button
                  type="button"
                  onClick={() => setBookingSearch('')}
                  aria-label="Clear search"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#4a6572] hover:text-[#062844]"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-[11px]">
              <thead className="border-b border-[#e8f1ef] bg-[#f8fbfa] text-[10px] font-semibold text-[#4a6572]">
                <tr>
                  <th className="px-3 py-2">{isId ? 'Kode' : 'Code'}</th>
                  <th className="px-3 py-2">{isId ? 'Tamu' : 'Guest'}</th>
                  <th className="px-3 py-2">{isId ? 'Paket' : 'Package'}</th>
                  <th className="px-3 py-2">{isId ? 'Tanggal' : 'Date'}</th>
                  <th className="px-3 py-2 text-right">Total</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2 text-right">{isId ? 'Aksi' : 'Action'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf3f2]">
                {filteredBookings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center">
                      <p className="text-xs text-[#4a6572]">
                        {bookings.length === 0
                          ? t.common.emptyState
                          : isId
                            ? 'Tidak ada booking yang cocok dengan filter.'
                            : 'No bookings match your search.'}
                      </p>
                      {(bookingStatusFilter !== 'all' || bookingSearch.trim() !== '') && (
                        <button
                          type="button"
                          onClick={() => {
                            setBookingStatusFilter('all');
                            setBookingSearch('');
                          }}
                          className="mt-2.5 rounded-lg border border-[#c3d9d5] bg-white px-3 py-1 text-[11px] font-semibold text-[#062844] hover:bg-[#edf5f4]"
                        >
                          {isId ? 'Reset filter' : 'Reset filters'}
                        </button>
                      )}
                    </td>
                  </tr>
                ) : (
                  filteredBookings.map((bk) => (
                    <tr key={bk.id} className="transition-colors hover:bg-[#f8fbfa]">
                      <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[11px] font-semibold text-[#062844] tabular-nums">
                        {bk.code}
                      </td>
                      <td className="px-3 py-2.5">
                        <p className="font-semibold text-[#062844]">{bk.guestName}</p>
                        <p className="text-[10px] text-[#5b7683]">
                          {bk.email} · {bk.phone}
                        </p>
                      </td>
                      <td className="px-3 py-2.5">
                        <p className="font-medium text-[#173142]">{bk.itemTitle}</p>
                        <p className="text-[10px] text-[#5b7683]">
                          {bk.category} · {bk.guests} {isId ? 'tamu' : 'guests'}
                          {bk.category === 'homestay'
                            ? ` · ${bk.nights} ${isId ? 'malam' : 'nights'}`
                            : ''}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[10px] text-[#365160] tabular-nums">
                        {bk.checkInDate}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-right">
                        <p className="font-mono text-[11px] font-semibold text-[#062844] tabular-nums">
                          {formatIdr(bk.totalIdr)}
                        </p>
                        <p className="font-mono text-[10px] text-[#6c8490] tabular-nums">
                          {formatUsd(bk.totalIdr)}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5">
                        <select
                          aria-label={`Status for booking ${bk.code}`}
                          value={bk.status}
                          onChange={(e) =>
                            handleUpdateBookingStatus(bk.id, e.target.value as BookingStatus)
                          }
                          className={`rounded-md border px-2 py-1 text-[10px] font-semibold transition-colors focus:outline-none ${
                            bk.status === 'confirmed'
                              ? 'border-[#b9dfd0] bg-[#f1faf5] text-[#0f6b49]'
                              : bk.status === 'cancelled'
                                ? 'border-red-200 bg-red-50 text-red-700'
                                : 'border-[#ecd8b1] bg-[#fffaf0] text-[#92580e]'
                          }`}
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteBooking(bk.id)}
                          aria-label={`Delete booking ${bk.code}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#5b7683] transition-colors hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          </section>
        </>
      )}

      {/* Trips Manager */}
      {tab === 'trips' && (
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-medium text-[#4a6572] tabular-nums">
              {catalog.trips.length} {isId ? 'paket trip terdaftar' : 'trip packages listed'}
            </p>
            <button
              type="button"
              onClick={() => {
                setIsNewTrip(true);
                setEditingTrip({
                  id: '',
                  slug: '',
                  title: emptyLocalized(''),
                  location: 'Raja Ampat',
                  durationLabel: emptyLocalized('4 Hari 3 Malam'),
                  nights: 3,
                  priceIdr: 5500000,
                  maxGuests: 10,
                  featured: false,
                  routeStyle: 'photo',
                  imageUrl: '/src/assets/images/trip_piaynemo_speedboat_1797865959373.jpg',
                  summary: emptyLocalized(''),
                  highlights: [],
                  includes: [],
                  excludes: [],
                  itinerary: [],
                });
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#14845b] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0f6b49]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              {isId ? 'Tambah Trip' : 'Add Trip'}
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {catalog.trips.map((trip) => (
              <div
                key={trip.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-[#d4e5e2] bg-white transition-shadow duration-200 hover:shadow-md"
              >
                <div className="h-32 w-full overflow-hidden">
                  <ResilientImage
                    src={trip.imageUrl}
                    alt={trip.title.en || trip.title.id}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    fallbackLabel={trip.title.id}
                  />
                </div>
                <div className="flex flex-1 flex-col p-3.5">
                  <p className="truncate text-[11px] text-[#5b7683]">
                    {trip.featured ? `${isId ? 'Unggulan' : 'Featured'} · ` : ''}
                    {trip.location} · {trip.nights} {isId ? 'malam' : 'nights'}
                  </p>
                  <h3 className="mt-0.5 line-clamp-2 text-sm font-semibold text-[#062844]">
                    {trip.title.id}
                  </h3>
                  <p className="mt-1 font-mono text-xs font-semibold text-[#0a7e8c] tabular-nums">
                    {formatIdr(trip.priceIdr)}
                  </p>
                  <div className="mt-auto flex items-center gap-1.5 pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        setIsNewTrip(false);
                        setEditingTrip(JSON.parse(JSON.stringify(trip)) as TripPackage);
                      }}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-[#c3d9d5] px-2.5 py-1.5 text-xs font-medium text-[#062844] transition-colors hover:bg-[#f2f9fa]"
                    >
                      <Edit2 className="h-3 w-3" aria-hidden="true" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteTrip(trip.id)}
                      aria-label={`Delete trip ${trip.title.id}`}
                      className="inline-flex items-center justify-center rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-50"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Akomodasi Manager */}
      {tab === 'homestays' && (
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-medium text-[#4a6572] tabular-nums">
              {catalog.homestays.length}{' '}
              {isId ? 'akomodasi terdaftar' : 'accommodations listed'}
            </p>
            <button
              type="button"
              onClick={() => {
                setIsNewHomestay(true);
                const defaultImg =
                  '/src/assets/images/homestay_beachfront_villa_1797865957317.jpg';
                const defaultAmenities = [
                  'Makan 3x sehari',
                  'Dermaga snorkeling',
                  'Listrik malam hari',
                ];
                setAmenitiesDraft(defaultAmenities.join('\n'));
                setEditingHomestay({
                  id: '',
                  title: emptyLocalized(''),
                  accommodationType: 'homestay',
                  island: 'Pulau Mansuar',
                  typeLabel: emptyLocalized('Beachfront Bungalow'),
                  pricePerNightIdr: 850000,
                  capacity: 2,
                  imageUrl: defaultImg,
                  gallery: [defaultImg],
                  summary: emptyLocalized(''),
                  amenities: defaultAmenities,
                  mealsIncluded: true,
                  checkInOut: '14:00 / 11:00 WIT',
                  distanceNote: '35 mnt speedboat dari Waisai',
                });
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#14845b] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0f6b49]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              {isId ? 'Tambah Akomodasi' : 'Add Accommodation'}
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {catalog.homestays.map((stay) => {
              const subtype = stay.accommodationType || 'homestay';
              const photoCount = normalizeGallery(stay.imageUrl, stay.gallery).length;
              return (
                <div
                  key={stay.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-[#d4e5e2] bg-white transition-shadow duration-200 hover:shadow-md"
                >
                  <div className="relative h-28 w-full overflow-hidden">
                    <ResilientImage
                      src={stay.imageUrl}
                      alt={stay.title.en || stay.title.id}
                      className="h-full w-full object-cover"
                      fallbackLabel={stay.title.id}
                    />
                    <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-1 p-2">
                      <span className="rounded-md bg-[#062844]/85 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                        {ACCOMMODATION_TYPE_LABELS[subtype]}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md bg-black/60 px-1.5 py-0.5 text-[10px] font-medium text-white tabular-nums">
                        <Images className="h-2.5 w-2.5" aria-hidden="true" />
                        {photoCount}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-3">
                    <p className="truncate text-[10px] text-[#4a6572]">
                      {stay.island} · {stay.capacity} guests · {stay.amenities.length}{' '}
                      {isId ? 'fasilitas' : 'amenities'}
                    </p>
                    <h3 className="mt-0.5 line-clamp-2 text-sm font-semibold text-[#062844]">
                      {stay.title.id}
                    </h3>
                    <p className="mt-1 font-mono text-xs font-semibold text-[#0a7e8c] tabular-nums">
                      {formatIdr(stay.pricePerNightIdr)} / night
                    </p>
                    <div className="mt-auto flex items-center justify-end gap-1.5 pt-3">
                      <button
                        type="button"
                        onClick={() => {
                          setIsNewHomestay(false);
                          const copy = JSON.parse(JSON.stringify(stay)) as Homestay;
                          copy.accommodationType = copy.accommodationType || 'homestay';
                          copy.gallery = normalizeGallery(copy.imageUrl, copy.gallery);
                          setAmenitiesDraft(copy.amenities.join('\n'));
                          setEditingHomestay(copy);
                        }}
                        className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-[#c3d9d5] px-2.5 py-1.5 text-xs font-medium text-[#062844] hover:bg-[#f2f9fa]"
                      >
                        <Edit2 className="h-3 w-3" aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteHomestay(stay.id)}
                        aria-label={`Delete accommodation ${stay.title.id}`}
                        className="inline-flex items-center justify-center rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Diving Manager */}
      {tab === 'diving' && (
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-medium text-[#4a6572] tabular-nums">
              {catalog.diving.length}{' '}
              {isId ? 'paket snorkeling & diving terdaftar' : 'packages listed'}
            </p>
            <button
              type="button"
              onClick={() => {
                setIsNewDive(true);
                const defaultImg =
                  '/src/assets/images/diving_manta_coral_reef_1797865957885.jpg';
                const defaultHighlights = ['Local divemaster', 'Lunch on boat'];
                const defaultIncludes = [
                  'Tabung & pemberat',
                  'Speedboat antar titik selam',
                ];
                setDiveHighlightsDraft(defaultHighlights.join('\n'));
                setDiveIncludesDraft(defaultIncludes.join('\n'));
                setEditingDive({
                  id: '',
                  title: emptyLocalized(''),
                  diveType: 'fundive',
                  site: 'Dampier Strait',
                  level: 'Open Water',
                  divesCount: 2,
                  maxDepthMeters: 22,
                  durationLabel: emptyLocalized('1 Hari'),
                  priceIdr: 2300000,
                  imageUrl: defaultImg,
                  gallery: [defaultImg],
                  summary: emptyLocalized(''),
                  highlights: defaultHighlights,
                  includes: defaultIncludes,
                  gearIncluded: true,
                });
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#14845b] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0f6b49]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              {isId ? 'Tambah Snorkeling / Diving' : 'Add Snorkeling / Diving'}
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {catalog.diving.map((dive) => {
              const subtype = dive.diveType || 'fundive';
              const photoCount = normalizeGallery(dive.imageUrl, dive.gallery).length;
              return (
                <div
                  key={dive.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-[#d4e5e2] bg-white transition-shadow duration-200 hover:shadow-md"
                >
                  <div className="relative h-28 w-full overflow-hidden">
                    <ResilientImage
                      src={dive.imageUrl}
                      alt={dive.title.en || dive.title.id}
                      className="h-full w-full object-cover"
                      fallbackLabel={dive.title.id}
                    />
                    <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-1 p-2">
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold text-white ${
                          subtype === 'snorkeling' ? 'bg-[#14845b]/90' : 'bg-[#0a7e8c]/90'
                        }`}
                      >
                        {DIVE_TYPE_LABELS[subtype]}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md bg-black/60 px-1.5 py-0.5 text-[10px] font-medium text-white tabular-nums">
                        <Images className="h-2.5 w-2.5" aria-hidden="true" />
                        {photoCount}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-3">
                    <p className="truncate text-[10px] text-[#4a6572]">
                      {subtype === 'snorkeling'
                        ? `${dive.site} · ${dive.divesCount} spot`
                        : `${dive.site} · ${dive.divesCount} dives · ${dive.maxDepthMeters}m`}
                    </p>
                    <h3 className="mt-0.5 line-clamp-2 text-sm font-semibold text-[#062844]">
                      {dive.title.id}
                    </h3>
                    <p className="mt-1 font-mono text-xs font-semibold text-[#0a7e8c] tabular-nums">
                      {formatIdr(dive.priceIdr)}
                    </p>
                    <div className="mt-auto flex items-center justify-end gap-1.5 pt-3">
                      <button
                        type="button"
                        onClick={() => {
                          setIsNewDive(false);
                          const copy = JSON.parse(JSON.stringify(dive)) as DivingPackage;
                          copy.diveType = copy.diveType || 'fundive';
                          copy.gallery = normalizeGallery(copy.imageUrl, copy.gallery);
                          copy.durationLabel = copy.durationLabel || emptyLocalized('');
                          copy.includes = copy.includes || [];
                          setDiveHighlightsDraft(copy.highlights.join('\n'));
                          setDiveIncludesDraft(copy.includes.join('\n'));
                          setEditingDive(copy);
                        }}
                        className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-[#c3d9d5] px-2.5 py-1.5 text-xs font-medium text-[#062844] hover:bg-[#f2f9fa]"
                      >
                        <Edit2 className="h-3 w-3" aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteDive(dive.id)}
                        aria-label={`Delete diving package ${dive.title.id}`}
                        className="inline-flex items-center justify-center rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Popup Promo Manager with Live Preview */}
      {tab === 'promo' && (
        <div className="grid gap-4 lg:grid-cols-12 lg:items-start">
          <form
            onSubmit={handleSavePromo}
            className="space-y-4 rounded-xl border border-[#d4e5e2] bg-white p-4 sm:p-5 lg:col-span-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e8f1ef] pb-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#062844]">
                  {isId ? 'Pengaturan Promo & Popup' : 'Promo & Popup Settings'}
                </h2>
                <p className="mt-0.5 text-xs text-[#5b7683]">
                  {isId
                    ? 'Perubahan langsung terlihat pada pratinjau di samping.'
                    : 'Changes reflect immediately in the live preview.'}
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-[#062844]">
                <span className="relative inline-flex h-5 w-9 shrink-0 items-center rounded-full bg-[#c9dad7] transition-colors has-[:checked]:bg-[#14845b]">
                  <input
                    type="checkbox"
                    checked={promoDraft.enabled}
                    onChange={(e) =>
                      setPromoDraft((p) => ({ ...p, enabled: e.target.checked }))
                    }
                    className="peer sr-only"
                  />
                  <span className="h-3.5 w-3.5 translate-x-1 rounded-full bg-white shadow-xs transition-transform peer-checked:translate-x-4.5" />
                </span>
                {promoDraft.enabled ? (isId ? 'Aktif' : 'Enabled') : isId ? 'Nonaktif' : 'Disabled'}
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#062844]">
                  {isId ? 'Judul Promo (ID)' : 'Headline (Indonesian)'}
                </label>
                <input
                  type="text"
                  value={promoDraft.title.id}
                  onChange={(e) =>
                    setPromoDraft((p) => ({
                      ...p,
                      title: { ...p.title, id: e.target.value },
                    }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm focus:border-[#0a7e8c] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#062844]">
                  {isId ? 'Judul Promo (EN)' : 'Headline (English)'}
                </label>
                <input
                  type="text"
                  value={promoDraft.title.en}
                  onChange={(e) =>
                    setPromoDraft((p) => ({
                      ...p,
                      title: { ...p.title, en: e.target.value },
                    }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm focus:border-[#0a7e8c] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#062844]">
                  {isId ? 'Trip Terkait' : 'Linked Trip'}
                </label>
                <select
                  value={promoDraft.tripId}
                  onChange={(e) =>
                    setPromoDraft((p) => ({ ...p, tripId: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-[#c3d9d5] bg-white px-3 py-2 text-sm focus:border-[#0a7e8c] focus:outline-none"
                >
                  {catalog.trips.map((tr) => (
                    <option key={tr.id} value={tr.id}>
                      {tr.title.id}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#062844]">
                    {isId ? 'Diskon (%)' : 'Discount (%)'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={promoDraft.discountPercent}
                    onChange={(e) =>
                      setPromoDraft((p) => ({
                        ...p,
                        discountPercent: Number(e.target.value),
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm tabular-nums focus:border-[#0a7e8c] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#062844]">
                    {isId ? 'Berlaku s/d' : 'Valid Until'}
                  </label>
                  <input
                    type="date"
                    value={promoDraft.validUntil}
                    onChange={(e) =>
                      setPromoDraft((p) => ({ ...p, validUntil: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm tabular-nums focus:border-[#0a7e8c] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#062844]">
                  {isId ? 'Deskripsi (ID)' : 'Description (Indonesian)'}
                </label>
                <textarea
                  rows={3}
                  value={promoDraft.subtitle.id}
                  onChange={(e) =>
                    setPromoDraft((p) => ({
                      ...p,
                      subtitle: { ...p.subtitle, id: e.target.value },
                    }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm focus:border-[#0a7e8c] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#062844]">
                  {isId ? 'Deskripsi (EN)' : 'Description (English)'}
                </label>
                <textarea
                  rows={3}
                  value={promoDraft.subtitle.en}
                  onChange={(e) =>
                    setPromoDraft((p) => ({
                      ...p,
                      subtitle: { ...p.subtitle, en: e.target.value },
                    }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm focus:border-[#0a7e8c] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#062844]">
                {isId ? 'Foto Promo' : 'Popup Image'}
              </label>
              <div className="mt-2 flex flex-wrap items-center gap-4">
                <div className="h-20 w-32 overflow-hidden rounded-lg border border-[#d4e5e2]">
                  <ResilientImage
                    src={promoDraft.imageUrl}
                    alt="Promo preview"
                    className="h-full w-full object-cover"
                  />
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#0a7e8c] px-4 py-2 text-xs font-semibold text-[#0a7e8c] transition-colors hover:bg-[#e0f2f4]">
                  <ImagePlus className="h-4 w-4" aria-hidden="true" />
                  {uploading
                    ? isId
                      ? 'Mengunggah...'
                      : 'Uploading...'
                    : isId
                      ? 'Unggah Foto'
                      : 'Upload Photo'}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    onChange={(e: ChangeEvent<HTMLInputElement>) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      handleImageUpload(file, (url) =>
                        setPromoDraft((p) => ({ ...p, imageUrl: url }))
                      );
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="pt-1">
              <button
                type="submit"
                disabled={uploading}
                className="rounded-lg bg-[#14845b] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0f6b49] disabled:opacity-60"
              >
                {isId ? 'Simpan Pengaturan Promo' : 'Save Promo Popup'}
              </button>
            </div>
          </form>

          {/* Live Promo Card Preview */}
          <div className="lg:col-span-5">
            <p className="mb-2 text-xs font-semibold text-[#4a6572]">
              {isId ? 'Pratinjau Popup Pengunjung' : 'Live Visitor Popup Preview'}
            </p>
            <div className="overflow-hidden rounded-2xl border border-[#d4e5e2] bg-white shadow-sm">
              <div className="relative h-36 w-full bg-[#062844]">
                <ResilientImage
                  src={promoDraft.imageUrl}
                  alt={promoDraft.title.id || 'Promo preview'}
                  className="h-full w-full object-cover object-center"
                  fallbackLabel={promoDraft.title.id || 'Promo'}
                />
              </div>
              <div className="p-4">
                <p className="text-[11px] font-medium text-[#0a7e8c]">
                  {t.modal.promoLabel}
                  {promoDraft.discountPercent > 0
                    ? ` · ${t.modal.discountOff} ${promoDraft.discountPercent}%`
                    : ''}
                </p>
                <h3 className="mt-1 font-display text-lg font-semibold leading-snug text-[#062844]">
                  {promoDraft.title.id || (isId ? 'Judul promo' : 'Promo title')}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4a6572]">
                  {promoDraft.subtitle.id ||
                    (isId ? 'Deskripsi promo akan tampil di sini.' : 'Promo description appears here.')}
                </p>
                <p className="mt-2.5 font-mono text-[11px] text-[#4a6572] tabular-nums">
                  {t.modal.validUntil}: {promoDraft.validUntil || '-'}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-[#e8f1ef] pt-3 text-xs">
                  <span className="font-medium text-[#4a6572]">
                    Status:{' '}
                    <span
                      className={
                        promoDraft.enabled
                          ? 'font-semibold text-[#14845b]'
                          : 'font-semibold text-[#6c8490]'
                      }
                    >
                      {promoDraft.enabled ? (isId ? 'Aktif' : 'Active') : isId ? 'Nonaktif' : 'Paused'}
                    </span>
                  </span>
                  <span className="rounded-lg bg-[#14845b] px-3 py-1.5 text-[11px] font-semibold text-white">
                    {promoDraft.ctaLabel.id || (isId ? 'Klaim Promo' : 'Claim Offer')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

        </div>
      </main>

      {/* Trip Edit/Add Modal */}
      {editingTrip && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#041b30]/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setEditingTrip(null)}
        >
          <form
            onSubmit={handleSaveTrip}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#d4e5e2] px-6 py-4">
              <h3 className="font-display text-xl font-semibold text-[#062844]">
                {isNewTrip ? 'Add Trip Package' : 'Edit Trip Package'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingTrip(null)}
                aria-label="Close"
                className="rounded-full p-1.5 text-[#4a6572] hover:bg-[#edf5f4]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4 overflow-y-auto p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#062844]">Title (ID)</label>
                  <input
                    required
                    type="text"
                    value={editingTrip.title.id}
                    onChange={(e) =>
                      setEditingTrip({
                        ...editingTrip,
                        title: { ...editingTrip.title, id: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#062844]">Title (EN)</label>
                  <input
                    type="text"
                    value={editingTrip.title.en}
                    onChange={(e) =>
                      setEditingTrip({
                        ...editingTrip,
                        title: { ...editingTrip.title, en: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#062844]">Location</label>
                  <input
                    type="text"
                    value={editingTrip.location}
                    onChange={(e) =>
                      setEditingTrip({ ...editingTrip, location: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#062844]">Price (IDR)</label>
                  <input
                    type="number"
                    min={0}
                    value={editingTrip.priceIdr}
                    onChange={(e) =>
                      setEditingTrip({ ...editingTrip, priceIdr: Number(e.target.value) })
                    }
                    className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#062844]">Nights</label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={editingTrip.nights}
                    onChange={(e) =>
                      setEditingTrip({ ...editingTrip, nights: Number(e.target.value) })
                    }
                    className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#062844]">Card Visual</label>
                  <select
                    value={editingTrip.routeStyle}
                    onChange={(e) =>
                      setEditingTrip({
                        ...editingTrip,
                        routeStyle: e.target.value as TripPackage['routeStyle'],
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#c3d9d5] bg-white px-3 py-2 text-sm"
                  >
                    <option value="photo">Uploaded Photo</option>
                    <option value="misool">Misool Route Map</option>
                    <option value="kabui">Kabui Bay Route Map</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#062844]">Summary (ID)</label>
                <textarea
                  rows={2}
                  value={editingTrip.summary.id}
                  onChange={(e) =>
                    setEditingTrip({
                      ...editingTrip,
                      summary: { ...editingTrip.summary, id: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#062844]">Photo Upload</label>
                <div className="mt-2 flex items-center gap-4">
                  <div className="h-16 w-24 overflow-hidden rounded-lg border border-[#d4e5e2]">
                    <ResilientImage
                      src={editingTrip.imageUrl}
                      alt="Trip preview"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#0a7e8c] px-4 py-2 text-xs font-semibold text-[#0a7e8c] hover:bg-[#e0f2f4]">
                    <ImagePlus className="h-4 w-4" aria-hidden="true" />
                    {uploading ? 'Uploading...' : 'Upload Image'}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        handleImageUpload(file, (url) =>
                          setEditingTrip((prev) =>
                            prev ? { ...prev, imageUrl: url, routeStyle: 'photo' } : prev
                          )
                        );
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-[#d4e5e2] px-6 py-4">
              <button
                type="button"
                onClick={() => setEditingTrip(null)}
                className="rounded-lg border border-[#c3d9d5] px-4 py-2 text-sm font-medium text-[#365160]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={uploading}
                className="rounded-lg bg-[#14845b] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0f6b49] disabled:opacity-60"
              >
                Save Trip
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Akomodasi Edit/Add Modal */}
      {editingHomestay && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#041b30]/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setEditingHomestay(null)}
        >
          <form
            onSubmit={handleSaveHomestay}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#d4e5e2] px-6 py-4">
              <h3 className="font-display text-xl font-semibold text-[#062844]">
                {isNewHomestay
                  ? isId
                    ? 'Tambah Akomodasi'
                    : 'Add Accommodation'
                  : isId
                    ? 'Edit Akomodasi'
                    : 'Edit Accommodation'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingHomestay(null)}
                aria-label="Close"
                className="rounded-full p-1.5 text-[#4a6572] hover:bg-[#edf5f4]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4 overflow-y-auto p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#062844]">
                    {isId ? 'Nama Akomodasi (ID)' : 'Name (ID)'}
                  </label>
                  <input
                    required
                    type="text"
                    value={editingHomestay.title.id}
                    onChange={(e) =>
                      setEditingHomestay({
                        ...editingHomestay,
                        title: { ...editingHomestay.title, id: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#062844]">
                    {isId ? 'Nama Akomodasi (EN)' : 'Name (EN)'}
                  </label>
                  <input
                    type="text"
                    value={editingHomestay.title.en}
                    onChange={(e) =>
                      setEditingHomestay({
                        ...editingHomestay,
                        title: { ...editingHomestay.title, en: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#062844]">
                    {isId ? 'Jenis Akomodasi' : 'Accommodation Type'}
                  </label>
                  <select
                    value={editingHomestay.accommodationType || 'homestay'}
                    onChange={(e) =>
                      setEditingHomestay({
                        ...editingHomestay,
                        accommodationType: e.target.value as AccommodationType,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#c3d9d5] bg-white px-3 py-2 text-sm"
                  >
                    <option value="homestay">Homestay</option>
                    <option value="resort">Resort</option>
                    <option value="penginapan">Penginapan / Guesthouse</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#062844]">
                    {isId ? 'Label Tipe Kamar' : 'Room Type Label'}
                  </label>
                  <input
                    type="text"
                    value={editingHomestay.typeLabel.id}
                    placeholder="cth: Overwater Bungalow"
                    onChange={(e) =>
                      setEditingHomestay({
                        ...editingHomestay,
                        typeLabel: {
                          ...editingHomestay.typeLabel,
                          id: e.target.value,
                          en: editingHomestay.typeLabel.en || e.target.value,
                        },
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#062844]">
                    {isId ? 'Pulau / Lokasi' : 'Island / Area'}
                  </label>
                  <input
                    type="text"
                    value={editingHomestay.island}
                    onChange={(e) =>
                      setEditingHomestay({ ...editingHomestay, island: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#062844]">
                      {isId ? 'Harga / Malam (IDR)' : 'Rate / Night (IDR)'}
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={editingHomestay.pricePerNightIdr}
                      onChange={(e) =>
                        setEditingHomestay({
                          ...editingHomestay,
                          pricePerNightIdr: Number(e.target.value),
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#062844]">
                      {isId ? 'Kapasitas' : 'Capacity'}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={editingHomestay.capacity}
                      onChange={(e) =>
                        setEditingHomestay({
                          ...editingHomestay,
                          capacity: Number(e.target.value),
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm tabular-nums"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#062844]">
                    Check-in / Check-out
                  </label>
                  <input
                    type="text"
                    placeholder="14:00 / 11:00 WIT"
                    value={editingHomestay.checkInOut || ''}
                    onChange={(e) =>
                      setEditingHomestay({ ...editingHomestay, checkInOut: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#062844]">
                    {isId ? 'Catatan Akses / Jarak' : 'Access / Distance Note'}
                  </label>
                  <input
                    type="text"
                    placeholder="30 mnt speedboat dari Waisai"
                    value={editingHomestay.distanceNote || ''}
                    onChange={(e) =>
                      setEditingHomestay({ ...editingHomestay, distanceNote: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#062844]">
                <input
                  type="checkbox"
                  checked={editingHomestay.mealsIncluded}
                  onChange={(e) =>
                    setEditingHomestay({
                      ...editingHomestay,
                      mealsIncluded: e.target.checked,
                    })
                  }
                  className="h-4 w-4 accent-[#14845b]"
                />
                {isId ? 'Termasuk makan 3x sehari' : 'Includes 3 daily meals'}
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#062844]">
                    {isId ? 'Deskripsi (ID)' : 'Summary (ID)'}
                  </label>
                  <textarea
                    rows={2}
                    value={editingHomestay.summary.id}
                    onChange={(e) =>
                      setEditingHomestay({
                        ...editingHomestay,
                        summary: { ...editingHomestay.summary, id: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#062844]">
                    {isId ? 'Deskripsi (EN)' : 'Summary (EN)'}
                  </label>
                  <textarea
                    rows={2}
                    value={editingHomestay.summary.en}
                    onChange={(e) =>
                      setEditingHomestay({
                        ...editingHomestay,
                        summary: { ...editingHomestay.summary, en: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#062844]">
                  {isId
                    ? 'Semua Fasilitas (1 fasilitas per baris)'
                    : 'All Facilities / Amenities (1 per line)'}
                </label>
                <textarea
                  rows={4}
                  value={amenitiesDraft}
                  onChange={(e) => setAmenitiesDraft(e.target.value)}
                  placeholder={'Makan 3x sehari\nListrik 24 jam\nDermaga snorkeling'}
                  className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-xs leading-relaxed"
                />
              </div>

              <GalleryEditor
                coverUrl={editingHomestay.imageUrl}
                gallery={editingHomestay.gallery || []}
                uploading={uploading}
                isId={isId}
                onUploadFile={handleImageUpload}
                onChange={(nextCover, nextGallery) =>
                  setEditingHomestay((prev) =>
                    prev ? { ...prev, imageUrl: nextCover, gallery: nextGallery } : prev
                  )
                }
                onInvalidUrl={() =>
                  showToast(
                    'err',
                    isId
                      ? 'URL foto harus diawali https://, http://, atau /'
                      : 'Image URL must start with https://, http://, or /'
                  )
                }
              />
            </div>
            <div className="flex justify-end gap-2 border-t border-[#d4e5e2] px-6 py-4">
              <button
                type="button"
                onClick={() => setEditingHomestay(null)}
                className="rounded-lg border border-[#c3d9d5] px-4 py-2 text-sm font-medium text-[#365160]"
              >
                {isId ? 'Batal' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={uploading}
                className="rounded-lg bg-[#14845b] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0f6b49] disabled:opacity-60"
              >
                {isId ? 'Simpan Akomodasi' : 'Save Accommodation'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Diving Edit/Add Modal */}
      {editingDive && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#041b30]/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setEditingDive(null)}
        >
          <form
            onSubmit={handleSaveDive}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#d4e5e2] px-6 py-4">
              <h3 className="font-display text-xl font-semibold text-[#062844]">
                {isNewDive
                  ? isId
                    ? 'Tambah Paket Snorkeling / Diving'
                    : 'Add Snorkeling / Diving Package'
                  : isId
                    ? 'Edit Paket Snorkeling / Diving'
                    : 'Edit Snorkeling / Diving Package'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingDive(null)}
                aria-label="Close"
                className="rounded-full p-1.5 text-[#4a6572] hover:bg-[#edf5f4]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4 overflow-y-auto p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#062844]">
                    Title (ID)
                  </label>
                  <input
                    required
                    type="text"
                    value={editingDive.title.id}
                    onChange={(e) =>
                      setEditingDive({
                        ...editingDive,
                        title: { ...editingDive.title, id: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#062844]">
                    Title (EN)
                  </label>
                  <input
                    type="text"
                    value={editingDive.title.en}
                    onChange={(e) =>
                      setEditingDive({
                        ...editingDive,
                        title: { ...editingDive.title, en: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#062844]">
                    {isId ? 'Jenis Paket' : 'Package Type'}
                  </label>
                  <select
                    value={editingDive.diveType || 'fundive'}
                    onChange={(e) =>
                      setEditingDive({
                        ...editingDive,
                        diveType: e.target.value as DiveType,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#c3d9d5] bg-white px-3 py-2 text-sm"
                  >
                    <option value="snorkeling">Snorkeling</option>
                    <option value="fundive">Fun Dive</option>
                    <option value="course">Kursus / Course</option>
                    <option value="liveaboard">Liveaboard / Safari</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#062844]">
                    {isId ? 'Durasi' : 'Duration Label'}
                  </label>
                  <input
                    type="text"
                    placeholder="cth: 1 Hari / 3 Hari"
                    value={editingDive.durationLabel?.id || ''}
                    onChange={(e) =>
                      setEditingDive({
                        ...editingDive,
                        durationLabel: {
                          ...(editingDive.durationLabel || emptyLocalized('')),
                          id: e.target.value,
                          en: editingDive.durationLabel?.en || e.target.value,
                        },
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#062844]">
                    Dive Site
                  </label>
                  <input
                    type="text"
                    value={editingDive.site}
                    onChange={(e) =>
                      setEditingDive({ ...editingDive, site: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#062844]">
                    Level / Sertifikasi
                  </label>
                  <input
                    type="text"
                    placeholder="Open Water / Beginner"
                    value={editingDive.level}
                    onChange={(e) =>
                      setEditingDive({ ...editingDive, level: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#062844]">
                    Price (IDR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editingDive.priceIdr}
                    onChange={(e) =>
                      setEditingDive({ ...editingDive, priceIdr: Number(e.target.value) })
                    }
                    className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm tabular-nums"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#062844]">
                      {editingDive.diveType === 'snorkeling' ? 'Spots' : 'Dives'}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={editingDive.divesCount}
                      onChange={(e) =>
                        setEditingDive({
                          ...editingDive,
                          divesCount: Number(e.target.value),
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#062844]">
                      Depth (m)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={editingDive.maxDepthMeters}
                      onChange={(e) =>
                        setEditingDive({
                          ...editingDive,
                          maxDepthMeters: Number(e.target.value),
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm tabular-nums"
                    />
                  </div>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#062844]">
                <input
                  type="checkbox"
                  checked={editingDive.gearIncluded}
                  onChange={(e) =>
                    setEditingDive({
                      ...editingDive,
                      gearIncluded: e.target.checked,
                    })
                  }
                  className="h-4 w-4 accent-[#0a7e8c]"
                />
                {isId ? 'Termasuk sewa peralatan selam lengkap' : 'Full dive gear included'}
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#062844]">
                    Summary (ID)
                  </label>
                  <textarea
                    rows={2}
                    value={editingDive.summary.id}
                    onChange={(e) =>
                      setEditingDive({
                        ...editingDive,
                        summary: { ...editingDive.summary, id: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#062844]">
                    Summary (EN)
                  </label>
                  <textarea
                    rows={2}
                    value={editingDive.summary.en}
                    onChange={(e) =>
                      setEditingDive({
                        ...editingDive,
                        summary: { ...editingDive.summary, en: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#062844]">
                    {isId ? 'Highlight (1 per baris)' : 'Highlights (1 per line)'}
                  </label>
                  <textarea
                    rows={4}
                    value={diveHighlightsDraft}
                    onChange={(e) => setDiveHighlightsDraft(e.target.value)}
                    placeholder={'Pemandu selam lokal\nMakan siang di boat'}
                    className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-xs leading-relaxed"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#062844]">
                    {isId ? 'Sudah Termasuk (1 per baris)' : 'Includes (1 per line)'}
                  </label>
                  <textarea
                    rows={4}
                    value={diveIncludesDraft}
                    onChange={(e) => setDiveIncludesDraft(e.target.value)}
                    placeholder={'Tabung & pemberat\nHanduk & snack hangat'}
                    className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-xs leading-relaxed"
                  />
                </div>
              </div>

              <GalleryEditor
                coverUrl={editingDive.imageUrl}
                gallery={editingDive.gallery || []}
                uploading={uploading}
                isId={isId}
                onUploadFile={handleImageUpload}
                onChange={(nextCover, nextGallery) =>
                  setEditingDive((prev) =>
                    prev ? { ...prev, imageUrl: nextCover, gallery: nextGallery } : prev
                  )
                }
                onInvalidUrl={() =>
                  showToast(
                    'err',
                    isId
                      ? 'URL foto harus diawali https://, http://, atau /'
                      : 'Image URL must start with https://, http://, or /'
                  )
                }
              />
            </div>
            <div className="flex justify-end gap-2 border-t border-[#d4e5e2] px-6 py-4">
              <button
                type="button"
                onClick={() => setEditingDive(null)}
                className="rounded-lg border border-[#c3d9d5] px-4 py-2 text-sm font-medium text-[#365160]"
              >
                {isId ? 'Batal' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={uploading}
                className="rounded-lg bg-[#14845b] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0f6b49] disabled:opacity-60"
              >
                {isId ? 'Simpan Paket' : 'Save Package'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
