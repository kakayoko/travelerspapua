import { type ChangeEvent, type FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Edit2,
  ImagePlus,
  Lock,
  LogOut,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type {
  AdminAuthStatus,
  Booking,
  BookingStatus,
  CatalogData,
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

  const [tab, setTab] = useState<AdminTab>('bookings');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [uploading, setUploading] = useState(false);

  // Modal Editors
  const [editingTrip, setEditingTrip] = useState<TripPackage | null>(null);
  const [isNewTrip, setIsNewTrip] = useState(false);
  const [editingHomestay, setEditingHomestay] = useState<Homestay | null>(null);
  const [isNewHomestay, setIsNewHomestay] = useState(false);
  const [editingDive, setEditingDive] = useState<DivingPackage | null>(null);
  const [isNewDive, setIsNewDive] = useState(false);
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
        body: JSON.stringify(editingHomestay),
      });
      if (handleUnauthorized(res)) return;
      if (res.ok) {
        await refreshCatalog();
        setEditingHomestay(null);
        showToast(
          'ok',
          isId
            ? isNewHomestay
              ? 'Homestay berhasil ditambahkan.'
              : 'Homestay berhasil diperbarui.'
            : isNewHomestay
              ? 'Homestay added.'
              : 'Homestay updated.'
        );
      } else {
        const err = await readJsonSafe<{ error?: string }>(res);
        showToast('err', err?.error || (isId ? 'Gagal menyimpan homestay.' : 'Could not save homestay.'));
      }
    } catch {
      showToast('err', isId ? 'Gagal menyimpan homestay.' : 'Could not save homestay.');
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
        showToast('ok', isId ? 'Homestay dihapus.' : 'Homestay deleted.');
      } else {
        const err = await readJsonSafe<{ error?: string }>(res);
        showToast('err', err?.error || (isId ? 'Gagal menghapus homestay.' : 'Could not delete homestay.'));
      }
    } catch {
      showToast('err', isId ? 'Gagal menghapus homestay.' : 'Could not delete homestay.');
    }
  };

  const handleSaveDive = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || !editingDive) return;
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
        body: JSON.stringify(editingDive),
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

  // Unauthenticated View (First-Run Setup or Login)
  if (!token) {
    return (
      <main className="mx-auto flex max-w-lg flex-col justify-center scroll-mt-20 px-4 py-12 sm:py-16">
        <button
          type="button"
          onClick={onBackToSite}
          className="mb-6 inline-flex w-fit items-center gap-2 text-sm font-medium text-[#0a7e8c] hover:text-[#062844]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t.admin.backToSite}
        </button>

        <div className="rounded-2xl border border-[#d4e5e2] bg-white p-7 shadow-sm sm:p-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e0f2f4] text-[#062844]">
            <Lock className="h-5 w-5" aria-hidden="true" />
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
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={authStatus?.needsSetup ? 'new-password' : 'current-password'}
                className="mt-1.5 w-full rounded-lg border border-[#c3d9d5] px-3.5 py-2.5 text-sm text-[#173142] focus:border-[#0a7e8c] focus:outline-none focus:ring-2 focus:ring-[#0a7e8c]/20"
              />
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
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  className="mt-1.5 w-full rounded-lg border border-[#c3d9d5] px-3.5 py-2.5 text-sm text-[#173142] focus:border-[#0a7e8c] focus:outline-none focus:ring-2 focus:ring-[#0a7e8c]/20"
                />
              </div>
            )}

            {authStatus?.envManaged && (
              <p className="rounded-lg border border-[#d4e5e2] bg-[#f2f9fa] px-3.5 py-2.5 text-xs leading-relaxed text-[#365160]">
                {isId
                  ? 'Kata sandi admin dikelola melalui Secret server (ADMIN_PASSWORD). Jika perlu memeriksa atau mengubahnya, buka menu Settings → Secrets.'
                  : 'Admin password is managed by the server secret (ADMIN_PASSWORD). Check or update it in Settings → Secrets.'}
              </p>
            )}

            {authError && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800" role="alert">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading || !authStatus}
              className="w-full rounded-lg bg-[#062844] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0a3673] disabled:opacity-60"
            >
              {authStatus?.needsSetup ? t.admin.setupButton : t.admin.loginButton}
            </button>
          </form>
        </div>
      </main>
    );
  }

  const pendingCount = bookings.filter((b) => b.status === 'pending').length;
  const confirmedCount = bookings.filter((b) => b.status === 'confirmed').length;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Admin Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#d4e5e2] pb-6">
        <div>
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0a7e8c] hover:text-[#062844]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            {t.admin.backToSite}
          </button>
          <h1 className="mt-1 font-display text-2xl font-semibold text-[#062844] sm:text-3xl">
            {t.admin.portalTitle}
          </h1>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 rounded-lg border border-[#c3d9d5] bg-white px-4 py-2 text-sm font-medium text-[#173142] transition-colors hover:bg-[#edf5f4]"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          {t.admin.logoutButton}
        </button>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className={`mt-5 rounded-lg border px-4 py-3 text-sm font-medium ${
            feedback.type === 'ok'
              ? 'border-[#cde5da] bg-[#f2faf6] text-[#0f6b49]'
              : 'border-red-200 bg-red-50 text-red-800'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Summary Metrics */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-[#d4e5e2] bg-white p-5">
          <p className="text-xs font-medium text-[#4a6572]">
            {isId ? 'Total Booking' : 'Total Bookings'}
          </p>
          <p className="mt-1 font-display text-2xl font-semibold text-[#062844] tabular-nums">
            {bookings.length}
          </p>
        </div>
        <div className="rounded-xl border border-[#d4e5e2] bg-white p-5">
          <p className="text-xs font-medium text-[#4a6572]">
            {isId ? 'Menunggu Konfirmasi' : 'Pending Review'}
          </p>
          <p className="mt-1 font-display text-2xl font-semibold text-[#0a7e8c] tabular-nums">
            {pendingCount}
          </p>
        </div>
        <div className="rounded-xl border border-[#d4e5e2] bg-white p-5">
          <p className="text-xs font-medium text-[#4a6572]">
            {isId ? 'Trip Dikonfirmasi' : 'Confirmed Trips'}
          </p>
          <p className="mt-1 font-display text-2xl font-semibold text-[#14845b] tabular-nums">
            {confirmedCount}
          </p>
        </div>
        <div className="rounded-xl border border-[#d4e5e2] bg-white p-5">
          <p className="text-xs font-medium text-[#4a6572]">
            {isId ? 'Daftar Tayang' : 'Published Listings'}
          </p>
          <p className="mt-1 font-display text-2xl font-semibold text-[#062844] tabular-nums">
            {catalog.trips.length + catalog.homestays.length + catalog.diving.length}
          </p>
        </div>
      </div>

      {/* Section Tabs */}
      <div
        className="mt-8 flex flex-wrap gap-1 rounded-xl bg-[#e6f1ef] p-1"
        role="tablist"
        aria-label="Admin sections"
      >
        {(
          [
            { key: 'bookings', label: t.admin.tabBookings },
            { key: 'trips', label: t.admin.tabTrips },
            { key: 'homestays', label: t.admin.tabHomestays },
            { key: 'diving', label: t.admin.tabDiving },
            { key: 'promo', label: t.admin.tabPromo },
          ] as const
        ).map((item) => (
          <button
            key={item.key}
            role="tab"
            type="button"
            aria-selected={tab === item.key}
            onClick={() => setTab(item.key)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
              tab === item.key
                ? 'bg-white text-[#062844] shadow-sm'
                : 'text-[#4a6572] hover:text-[#062844]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Bookings Table */}
      {tab === 'bookings' && (
        <section className="mt-6 overflow-hidden rounded-2xl border border-[#d4e5e2] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-[#d4e5e2] bg-[#f6faf9] text-xs font-semibold text-[#4a6572]">
                <tr>
                  <th className="px-5 py-3.5">Code</th>
                  <th className="px-5 py-3.5">Guest</th>
                  <th className="px-5 py-3.5">Package</th>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5">Total</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ebf2f0]">
                {bookings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-10 text-center text-[#4a6572]">
                      {t.common.emptyState}
                    </td>
                  </tr>
                ) : (
                  bookings.map((bk) => (
                    <tr key={bk.id} className="hover:bg-[#f9fcfb]">
                      <td className="whitespace-nowrap px-5 py-4 font-mono text-xs font-medium text-[#062844] tabular-nums">
                        {bk.code}
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#062844]">{bk.guestName}</p>
                        <p className="text-xs text-[#4a6572]">
                          {bk.email} · {bk.phone}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-[#173142]">{bk.itemTitle}</p>
                        <p className="text-xs text-[#4a6572]">
                          {bk.category} · {bk.guests} guests
                          {bk.category === 'homestay' ? ` · ${bk.nights} nights` : ''}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 font-mono text-xs text-[#173142] tabular-nums">
                        {bk.checkInDate}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <p className="font-mono text-xs font-semibold text-[#062844] tabular-nums">
                          {formatIdr(bk.totalIdr)}
                        </p>
                        <p className="font-mono text-xs text-[#4a6572] tabular-nums">
                          {formatUsd(bk.totalIdr)}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <select
                          aria-label={`Status for booking ${bk.code}`}
                          value={bk.status}
                          onChange={(e) =>
                            handleUpdateBookingStatus(bk.id, e.target.value as BookingStatus)
                          }
                          className="rounded-md border border-[#c3d9d5] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#062844]"
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteBooking(bk.id)}
                          aria-label={`Delete booking ${bk.code}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#4a6572] transition-colors hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Trips Manager */}
      {tab === 'trips' && (
        <section className="mt-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-[#062844]">
              {t.admin.tabTrips}
            </h2>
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
              className="inline-flex items-center gap-2 rounded-lg bg-[#14845b] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0f6b49]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Trip
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {catalog.trips.map((trip) => (
              <div
                key={trip.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#d4e5e2] bg-white"
              >
                <div className="h-40 w-full overflow-hidden">
                  <ResilientImage
                    src={trip.imageUrl}
                    alt={trip.title.en}
                    className="h-full w-full object-cover"
                    fallbackLabel={trip.title.en}
                  />
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="text-xs text-[#4a6572]">
                    {trip.location} · {trip.nights} nights
                  </p>
                  <h3 className="mt-1 font-semibold text-[#062844]">{trip.title.id}</h3>
                  <p className="mt-1 font-mono text-sm font-semibold text-[#0a7e8c] tabular-nums">
                    {formatIdr(trip.priceIdr)}
                  </p>
                  <div className="mt-auto flex items-center justify-end gap-2 pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setIsNewTrip(false);
                        setEditingTrip(JSON.parse(JSON.stringify(trip)) as TripPackage);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#c3d9d5] px-3 py-1.5 text-xs font-medium text-[#062844] hover:bg-[#f2f9fa]"
                    >
                      <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteTrip(trip.id)}
                      aria-label={`Delete trip ${trip.title.id}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Homestays Manager */}
      {tab === 'homestays' && (
        <section className="mt-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-[#062844]">
              {t.admin.tabHomestays}
            </h2>
            <button
              type="button"
              onClick={() => {
                setIsNewHomestay(true);
                setEditingHomestay({
                  id: '',
                  title: emptyLocalized(''),
                  island: 'Pulau Mansuar',
                  typeLabel: emptyLocalized('Beachfront Bungalow'),
                  pricePerNightIdr: 850000,
                  capacity: 2,
                  imageUrl: '/src/assets/images/homestay_beachfront_villa_1797865957317.jpg',
                  summary: emptyLocalized(''),
                  amenities: ['Makan 3x sehari', 'Dermaga snorkeling'],
                  mealsIncluded: true,
                });
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-[#14845b] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0f6b49]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Homestay
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {catalog.homestays.map((stay) => (
              <div
                key={stay.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#d4e5e2] bg-white"
              >
                <div className="h-40 w-full overflow-hidden">
                  <ResilientImage
                    src={stay.imageUrl}
                    alt={stay.title.en}
                    className="h-full w-full object-cover"
                    fallbackLabel={stay.title.en}
                  />
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="text-xs text-[#4a6572]">
                    {stay.island} · {stay.capacity} guests
                  </p>
                  <h3 className="mt-1 font-semibold text-[#062844]">{stay.title.id}</h3>
                  <p className="mt-1 font-mono text-sm font-semibold text-[#0a7e8c] tabular-nums">
                    {formatIdr(stay.pricePerNightIdr)} / night
                  </p>
                  <div className="mt-auto flex items-center justify-end gap-2 pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setIsNewHomestay(false);
                        setEditingHomestay(JSON.parse(JSON.stringify(stay)) as Homestay);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#c3d9d5] px-3 py-1.5 text-xs font-medium text-[#062844] hover:bg-[#f2f9fa]"
                    >
                      <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteHomestay(stay.id)}
                      aria-label={`Delete homestay ${stay.title.id}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Diving Manager */}
      {tab === 'diving' && (
        <section className="mt-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-[#062844]">
              {t.admin.tabDiving}
            </h2>
            <button
              type="button"
              onClick={() => {
                setIsNewDive(true);
                setEditingDive({
                  id: '',
                  title: emptyLocalized(''),
                  site: 'Dampier Strait',
                  level: 'Open Water',
                  divesCount: 2,
                  maxDepthMeters: 22,
                  priceIdr: 2300000,
                  imageUrl: '/src/assets/images/diving_manta_coral_reef_1797865957885.jpg',
                  summary: emptyLocalized(''),
                  highlights: ['Local divemaster', 'Lunch on boat'],
                  gearIncluded: true,
                });
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-[#14845b] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0f6b49]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Diving
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {catalog.diving.map((dive) => (
              <div
                key={dive.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#d4e5e2] bg-white"
              >
                <div className="h-40 w-full overflow-hidden">
                  <ResilientImage
                    src={dive.imageUrl}
                    alt={dive.title.en}
                    className="h-full w-full object-cover"
                    fallbackLabel={dive.title.en}
                  />
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="text-xs text-[#4a6572]">
                    {dive.site} · {dive.divesCount} dives · {dive.maxDepthMeters}m
                  </p>
                  <h3 className="mt-1 font-semibold text-[#062844]">{dive.title.id}</h3>
                  <p className="mt-1 font-mono text-sm font-semibold text-[#0a7e8c] tabular-nums">
                    {formatIdr(dive.priceIdr)}
                  </p>
                  <div className="mt-auto flex items-center justify-end gap-2 pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setIsNewDive(false);
                        setEditingDive(JSON.parse(JSON.stringify(dive)) as DivingPackage);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#c3d9d5] px-3 py-1.5 text-xs font-medium text-[#062844] hover:bg-[#f2f9fa]"
                    >
                      <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteDive(dive.id)}
                      aria-label={`Delete diving package ${dive.title.id}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Popup Promo Manager */}
      {tab === 'promo' && (
        <form
          onSubmit={handleSavePromo}
          className="mt-6 max-w-3xl space-y-5 rounded-2xl border border-[#d4e5e2] bg-white p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-[#062844]">
              Popup Promo Settings
            </h2>
            <label className="flex items-center gap-2 text-sm font-medium text-[#062844]">
              <input
                type="checkbox"
                checked={promoDraft.enabled}
                onChange={(e) =>
                  setPromoDraft((p) => ({ ...p, enabled: e.target.checked }))
                }
                className="h-4 w-4 accent-[#14845b]"
              />
              Enable Popup
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#062844]">
                Headline (Indonesian)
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
                className="mt-1.5 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#062844]">
                Headline (English)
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
                className="mt-1.5 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#062844]">
                Linked Trip
              </label>
              <select
                value={promoDraft.tripId}
                onChange={(e) =>
                  setPromoDraft((p) => ({ ...p, tripId: e.target.value }))
                }
                className="mt-1.5 w-full rounded-lg border border-[#c3d9d5] bg-white px-3 py-2 text-sm"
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
                  Discount (%)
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
                  className="mt-1.5 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#062844]">
                  Valid Until
                </label>
                <input
                  type="date"
                  value={promoDraft.validUntil}
                  onChange={(e) =>
                    setPromoDraft((p) => ({ ...p, validUntil: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm tabular-nums"
                />
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#062844]">
                Description (Indonesian)
              </label>
              <textarea
                rows={2}
                value={promoDraft.subtitle.id}
                onChange={(e) =>
                  setPromoDraft((p) => ({
                    ...p,
                    subtitle: { ...p.subtitle, id: e.target.value },
                  }))
                }
                className="mt-1.5 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#062844]">
                Description (English)
              </label>
              <textarea
                rows={2}
                value={promoDraft.subtitle.en}
                onChange={(e) =>
                  setPromoDraft((p) => ({
                    ...p,
                    subtitle: { ...p.subtitle, en: e.target.value },
                  }))
                }
                className="mt-1.5 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#062844]">
              Popup Image
            </label>
            <div className="mt-2 flex flex-wrap items-center gap-4">
              <div className="h-20 w-32 overflow-hidden rounded-lg border border-[#d4e5e2]">
                <ResilientImage
                  src={promoDraft.imageUrl}
                  alt="Promo preview"
                  className="h-full w-full object-cover"
                />
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#0a7e8c] px-4 py-2 text-xs font-semibold text-[#0a7e8c] hover:bg-[#e0f2f4]">
                <ImagePlus className="h-4 w-4" aria-hidden="true" />
                {uploading ? 'Uploading...' : 'Upload Photo'}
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

          <button
            type="submit"
            disabled={uploading}
            className="rounded-lg bg-[#14845b] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0f6b49] disabled:opacity-60"
          >
            Save Promo Popup
          </button>
        </form>
      )}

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

      {/* Homestay Edit/Add Modal */}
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
            className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#d4e5e2] px-6 py-4">
              <h3 className="font-display text-xl font-semibold text-[#062844]">
                {isNewHomestay ? 'Add Homestay' : 'Edit Homestay'}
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
                  <label className="block text-xs font-semibold text-[#062844]">Name (ID)</label>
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
                  <label className="block text-xs font-semibold text-[#062844]">Island</label>
                  <input
                    type="text"
                    value={editingHomestay.island}
                    onChange={(e) =>
                      setEditingHomestay({ ...editingHomestay, island: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#062844]">
                    Rate / Night / Guest (IDR)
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
                  <label className="block text-xs font-semibold text-[#062844]">Capacity</label>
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
                <label className="block text-xs font-semibold text-[#062844]">Summary (ID)</label>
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
                <label className="block text-xs font-semibold text-[#062844]">Photo Upload</label>
                <div className="mt-2 flex items-center gap-4">
                  <div className="h-16 w-24 overflow-hidden rounded-lg border border-[#d4e5e2]">
                    <ResilientImage
                      src={editingHomestay.imageUrl}
                      alt="Homestay preview"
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
                          setEditingHomestay((prev) => (prev ? { ...prev, imageUrl: url } : prev))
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
                onClick={() => setEditingHomestay(null)}
                className="rounded-lg border border-[#c3d9d5] px-4 py-2 text-sm font-medium text-[#365160]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={uploading}
                className="rounded-lg bg-[#14845b] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0f6b49] disabled:opacity-60"
              >
                Save Homestay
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
            className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#d4e5e2] px-6 py-4">
              <h3 className="font-display text-xl font-semibold text-[#062844]">
                {isNewDive ? 'Add Diving Package' : 'Edit Diving Package'}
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
                  <label className="block text-xs font-semibold text-[#062844]">Title (ID)</label>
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
                  <label className="block text-xs font-semibold text-[#062844]">Dive Site</label>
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
                  <label className="block text-xs font-semibold text-[#062844]">Price (IDR)</label>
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
                    <label className="block text-xs font-semibold text-[#062844]">Dives</label>
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={editingDive.divesCount}
                      onChange={(e) =>
                        setEditingDive({ ...editingDive, divesCount: Number(e.target.value) })
                      }
                      className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#062844]">Depth (m)</label>
                    <input
                      type="number"
                      min={5}
                      max={50}
                      value={editingDive.maxDepthMeters}
                      onChange={(e) =>
                        setEditingDive({ ...editingDive, maxDepthMeters: Number(e.target.value) })
                      }
                      className="mt-1 w-full rounded-lg border border-[#c3d9d5] px-3 py-2 text-sm tabular-nums"
                    />
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#062844]">Summary (ID)</label>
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
                <label className="block text-xs font-semibold text-[#062844]">Photo Upload</label>
                <div className="mt-2 flex items-center gap-4">
                  <div className="h-16 w-24 overflow-hidden rounded-lg border border-[#d4e5e2]">
                    <ResilientImage
                      src={editingDive.imageUrl}
                      alt="Diving preview"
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
                          setEditingDive((prev) => (prev ? { ...prev, imageUrl: url } : prev))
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
                onClick={() => setEditingDive(null)}
                className="rounded-lg border border-[#c3d9d5] px-4 py-2 text-sm font-medium text-[#365160]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={uploading}
                className="rounded-lg bg-[#14845b] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0f6b49] disabled:opacity-60"
              >
                Save Diving
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
