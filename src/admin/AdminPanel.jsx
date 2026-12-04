import React, { useState, useEffect, useMemo } from 'react';
import { CATEGORIES } from '../data/catalog';
import { formatRupiah } from '../config/store';
import {
  AVAILABLE_BOTTLE_IMAGES,
  getDefaultProducts,
  getSupabaseConfig,
  getSavedSession,
  clearAdminSession,
  adminSignIn,
  loadStoreData,
  saveProduct,
  deleteProduct,
  saveSettingsAndPromos,
  resetLocalOverrides,
  seedProductsToSupabase,
  loadOrders,
  updateOrderStatus,
  loadSampleClaims,
  updateSampleClaimStatus,
  loadFavoriteStats,
  clearFavoriteEvents,
} from '../lib/storeRepository';
import {
  SearchIcon,
  PlusIcon,
  TrashIcon,
  WhatsAppIcon,
  CheckCircleIcon,
  ArrowRightIcon,
  HeartIcon,
} from '../components/Icons';
import ProductEditorModal from './ProductEditorModal';

const ORDER_STATUS_META = {
  pending: { label: 'Menunggu', cls: 'bg-[#FCF7E8] text-[#854D0E]' },
  redirected_wa: { label: 'Dialihkan ke WA', cls: 'bg-[#E7F0F7] text-[#1D3B55]' },
  confirmed: { label: 'Dikonfirmasi', cls: 'bg-[#E7F3EE] text-[#153E30]' },
  completed: { label: 'Selesai', cls: 'bg-[#DCFCE7] text-[#166534]' },
  cancelled: { label: 'Dibatalkan', cls: 'bg-[#FBEFEF] text-[#9B1C1C]' },
};

const STOCK_STATUS_META = {
  available: { label: 'Tersedia', cls: 'bg-[#E7F3EE] text-[#153E30]' },
  preorder: { label: 'Pre-Order', cls: 'bg-[#FCF7E8] text-[#854D0E]' },
  soldout: { label: 'Habis', cls: 'bg-[#FBEFEF] text-[#9B1C1C]' },
};

const SQL_SCHEMA_SNIPPET = `-- Jalankan di SQL Editor Dokploy Supabase Studio
create table if not exists public.products (
  id text primary key, name text not null, line text default 'Extrait de Parfum',
  gender text default 'Unisex', category text not null default 'flagship',
  scent_family text, occasion text, longevity text, sillage text, description text,
  notes jsonb default '{"top":[],"middle":[],"base":[]}'::jsonb, image_url text,
  variants jsonb default '[]'::jsonb, sections jsonb default '["featured"]'::jsonb,
  is_active boolean default true, stock_status text default 'available',
  sort_order int default 0, updated_at timestamptz default now(), created_at timestamptz default now()
);
-- Lihat file lengkap supabase/schema.sql di repository untuk tabel orders, store_settings & RLS.`;

export default function AdminPanel() {
  const sbConfig = getSupabaseConfig();
  const [session, setSession] = useState(() => getSavedSession());
  const [activeTab, setActiveTab] = useState('catalog');

  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passcode, setPasscode] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Data state
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dataMode, setDataMode] = useState(sbConfig.enabled ? 'supabase' : 'local');
  const [products, setProducts] = useState([]);
  const [settings, setSettings] = useState(null);
  const [promos, setPromos] = useState([]);
  const [orders, setOrders] = useState([]);
  const [sampleClaims, setSampleClaims] = useState([]);
  const [favoriteStats, setFavoriteStats] = useState({ totalLikes: 0, totalAddClicks: 0, ranking: [] });

  // Catalog filters & editor
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [editingProduct, setEditingProduct] = useState(null);
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    window.clearTimeout(window.__scentplusAdminToast);
    window.__scentplusAdminToast = window.setTimeout(() => setToast(''), 3200);
  };

  const refreshAll = async (token = session?.accessToken) => {
    setLoading(true);
    try {
      const [storeRes, orderRes, sampleRes, favRes] = await Promise.all([
        loadStoreData({ includeInactive: true, accessToken: token }),
        loadOrders(token),
        loadSampleClaims(token),
        loadFavoriteStats(token),
      ]);
      setDataMode(storeRes.mode);
      setProducts(storeRes.products);
      setSettings(storeRes.settings);
      setPromos(storeRes.promos);
      setOrders(orderRes);
      setSampleClaims(sampleRes);
      setFavoriteStats(favRes);
    } finally {
      setLoading(false);
    }
  };

  const refreshLiveAnalytics = async (token = session?.accessToken) => {
    try {
      const [orderRes, sampleRes, favRes] = await Promise.all([
        loadOrders(token),
        loadSampleClaims(token),
        loadFavoriteStats(token),
      ]);
      setOrders(orderRes);
      setSampleClaims(sampleRes);
      setFavoriteStats(favRes);
    } catch {
      // silent background refresh
    }
  };

  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Admin Panel | SCENTPLUS Official';
    let robotsMeta = document.querySelector('meta[name="robots"]');
    const created = !robotsMeta;
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.name = 'robots';
      document.head.appendChild(robotsMeta);
    }
    const prevRobots = robotsMeta.getAttribute('content');
    robotsMeta.setAttribute('content', 'noindex, nofollow');

    return () => {
      document.title = prevTitle;
      if (created) {
        robotsMeta.remove();
      } else if (prevRobots !== null) {
        robotsMeta.setAttribute('content', prevRobots);
      } else {
        robotsMeta.removeAttribute('content');
      }
    };
  }, []);

  useEffect(() => {
    const onSessionUpdated = (e) => {
      if (e.detail) setSession(e.detail);
    };
    const onSessionExpired = () => {
      setSession(null);
      setLoginError('Sesi login admin sudah berakhir (1 jam). Silakan login ulang.');
    };
    window.addEventListener('scentplus:session-updated', onSessionUpdated);
    window.addEventListener('scentplus:session-expired', onSessionExpired);
    return () => {
      window.removeEventListener('scentplus:session-updated', onSessionUpdated);
      window.removeEventListener('scentplus:session-expired', onSessionExpired);
    };
  }, []);

  useEffect(() => {
    if (!session) return;
    refreshAll(session.accessToken);

    const onTriggerRefresh = () => {
      if (document.visibilityState === 'visible') {
        refreshLiveAnalytics(session.accessToken);
      }
    };

    const intervalId = window.setInterval(onTriggerRefresh, 10000);
    window.addEventListener('focus', onTriggerRefresh);
    window.addEventListener('storage', onTriggerRefresh);
    document.addEventListener('visibilitychange', onTriggerRefresh);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', onTriggerRefresh);
      window.removeEventListener('storage', onTriggerRefresh);
      document.removeEventListener('visibilitychange', onTriggerRefresh);
    };
  }, [session]);

  const handleClearFavoriteStats = async () => {
    if (!window.confirm('Reset semua data analitik parfum favorit kembali ke 0?')) return;
    try {
      const empty = await clearFavoriteEvents(session?.accessToken);
      setFavoriteStats(empty);
      showToast('Data analitik parfum favorit berhasil direset ke 0.');
    } catch (err) {
      showToast(err.message || 'Gagal mereset data favorit.');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const nextSession = await adminSignIn({ email, password, passcode });
      setSession(nextSession);
    } catch (err) {
      setLoginError(err.message || 'Gagal masuk ke Admin Panel.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    clearAdminSession();
    setSession(null);
  };

  const handleSaveProduct = async (productPayload) => {
    setSaving(true);
    try {
      const next = await saveProduct(productPayload, products, session?.accessToken);
      setProducts(next);
      setEditingProduct(null);
      showToast(`Produk "${productPayload.name}" berhasil disimpan.`);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (product) => {
    try {
      const updated = { ...product, isActive: !product.isActive };
      const next = await saveProduct(updated, products, session?.accessToken);
      setProducts(next);
      showToast(
        `${product.name} ${updated.isActive ? 'diaktifkan di storefront' : 'disembunyikan (draft)'}.`
      );
    } catch (err) {
      showToast(err.message || 'Gagal mengubah status produk.');
    }
  };

  const handleChangeStockStatus = async (product, stockStatus) => {
    try {
      const updated = { ...product, stockStatus };
      const next = await saveProduct(updated, products, session?.accessToken);
      setProducts(next);
      showToast(`Stok ${product.name} diubah menjadi ${STOCK_STATUS_META[stockStatus]?.label}.`);
    } catch (err) {
      showToast(err.message || 'Gagal mengubah status stok.');
    }
  };

  const handleDeleteProduct = async (product) => {
    if (!window.confirm(`Hapus permanen "${product.name}" dari katalog?`)) return;
    try {
      const next = await deleteProduct(product.id, products, session?.accessToken);
      setProducts(next);
      showToast(`Produk "${product.name}" dihapus.`);
    } catch (err) {
      showToast(err.message || 'Gagal menghapus produk.');
    }
  };

  const handleSaveSettingsAndPromos = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSettingsAndPromos({ settings, promos }, session?.accessToken);
      showToast('Pengaturan toko & kartu promo berhasil disimpan.');
    } catch (err) {
      showToast(err.message || 'Gagal menyimpan pengaturan.');
    } finally {
      setSaving(false);
    }
  };

  const handleSeedSupabase = async () => {
    setSaving(true);
    try {
      const mergedProducts = await seedProductsToSupabase(products, session?.accessToken);
      setProducts(mergedProducts);
      showToast(`Berhasil menyinkronkan ${mergedProducts.length} produk lengkap ke Supabase!`);
    } catch (err) {
      showToast(err.message || 'Gagal sinkronisasi ke Supabase.');
    } finally {
      setSaving(false);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            exportedAt: new Date().toISOString(),
            products,
            settings,
            promos,
            orders,
            favoriteStats,
          },
          null,
          2
        ),
      ],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `scentplus-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON lengkap (katalog, promo & lead) berhasil diunduh.');
  };

  const handleResetDefault = () => {
    if (!window.confirm('Kembalikan data lokal ke katalog bawaan kode?')) return;
    resetLocalOverrides();
    refreshAll(session?.accessToken);
    showToast('Katalog lokal dikembalikan ke default.');
  };

  const handleOrderStatusChange = async (orderId, status) => {
    try {
      const next = await updateOrderStatus(orderId, status, orders, session?.accessToken);
      setOrders(next);
      showToast('Status pesanan diperbarui.');
    } catch (err) {
      showToast(err.message || 'Gagal mengubah status pesanan.');
    }
  };

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat = categoryFilter === 'all' || p.category === categoryFilter;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.scentFamily.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q)
      );
    });
  }, [products, search, categoryFilter]);

  const defaultProducts = useMemo(() => getDefaultProducts(), []);
  const missingDefaultsCount = useMemo(
    () => defaultProducts.filter((dp) => !products.some((p) => p.id === dp.id)).length,
    [defaultProducts, products]
  );

  const stats = useMemo(() => {
    const activeCount = products.filter((p) => p.isActive !== false).length;
    const totalVariants = products.reduce((sum, p) => sum + (p.variants?.length || 0), 0);
    const leadRevenue = orders
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, o) => sum + (Number(o.total) || 0), 0);
    return { activeCount, totalVariants, totalOrders: orders.length, leadRevenue };
  }, [products, orders]);

  // LOGIN GATE
  if (!session) {
    return (
      <div className="min-h-dvh bg-[var(--color-surface-50)] flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl border border-[var(--color-border-subtle)] p-6 sm:p-8 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <a href="/" className="inline-flex items-center gap-2.5 font-[family-name:var(--font-display)] text-xl font-extrabold tracking-tight text-[var(--color-ink-950)]">
              <img src="/images/scentplus-logo-dark.png" alt="SCENTPLUS" className="w-7 h-7 object-contain" />
              <span>SCENTPLUS</span>
            </a>
            <span className="px-2.5 py-1 rounded-full bg-[var(--color-accent-100)] text-[var(--color-accent-950)] text-[11px] font-bold">
              Admin Panel
            </span>
          </div>

          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--color-ink-950)]">
            Masuk ke Dashboard
          </h1>
          <p className="text-sm text-[var(--color-ink-600)] mt-1 leading-relaxed">
            Kelola katalog parfum, harga ukuran 50ml &amp; 100ml, promo homepage, serta lead checkout WACommerce.
          </p>

          {!sbConfig.enabled && (
            <div className="mt-4 p-3 rounded-xl bg-[var(--color-surface-50)] border border-[var(--color-border-subtle)] text-xs text-[var(--color-ink-700)]">
              <p>
                {import.meta.env.DEV ? (
                  <>
                    <strong className="text-[var(--color-ink-950)]">Mode Dev Lokal:</strong> Masukkan passcode tim (<code className="font-bold">scentplus2026</code>) untuk mencoba fitur admin.
                  </>
                ) : (
                  <>
                    <strong className="text-[#9B1C1C]">Konfigurasi Supabase belum aktif:</strong> Pastikan variabel <code className="font-bold">VITE_SUPABASE_URL</code> dan <code className="font-bold">VITE_SUPABASE_ANON_KEY</code> terpasang di Vercel.
                  </>
                )}
              </p>
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            {loginError && (
              <p role="alert" className="p-3 rounded-xl bg-[#FBEFEF] text-[#9B1C1C] text-xs font-semibold">
                {loginError}
              </p>
            )}

            {sbConfig.enabled ? (
              <>
                <div>
                  <label htmlFor="admin-email" className="block text-xs font-bold text-[var(--color-ink-900)] mb-1.5">
                    Email Admin
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@scentplusofficial.com"
                    required
                    className="w-full h-11 px-3.5 rounded-xl border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink-950)]"
                  />
                </div>
                <div>
                  <label htmlFor="admin-pass" className="block text-xs font-bold text-[var(--color-ink-900)] mb-1.5">
                    Password
                  </label>
                  <input
                    id="admin-pass"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full h-11 px-3.5 rounded-xl border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink-950)]"
                  />
                </div>
              </>
            ) : (
              <div>
                <label htmlFor="admin-pin" className="block text-xs font-bold text-[var(--color-ink-900)] mb-1.5">
                  Passcode Tim Admin
                </label>
                <input
                  id="admin-pin"
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Masukkan passcode"
                  required
                  className="w-full h-11 px-3.5 rounded-xl border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink-950)]"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full min-h-12 rounded-xl bg-[var(--color-ink-950)] text-white text-sm font-semibold hover:bg-[var(--color-accent-900)] transition-colors disabled:opacity-60"
            >
              {loggingIn ? 'Memverifikasi...' : 'Masuk ke Admin Panel'}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-[var(--color-surface-100)] text-center">
            <a href="/" className="text-xs font-semibold text-[var(--color-ink-600)] hover:text-[var(--color-ink-950)]">
              ← Kembali ke Storefront SCENTPLUS
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[var(--color-surface-50)] text-[var(--color-ink-950)] pb-12">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-[var(--color-border-subtle)]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <a href="/" className="inline-flex items-center gap-2 font-[family-name:var(--font-display)] text-lg sm:text-xl font-extrabold tracking-tight text-[var(--color-ink-950)] shrink-0">
              <img src="/images/scentplus-logo-dark.png" alt="SCENTPLUS" className="w-6 h-6 object-contain" />
              <span>SCENTPLUS</span>
            </a>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[var(--color-surface-100)] text-[var(--color-ink-700)]">
              <span
                className={`w-2 h-2 rounded-full ${
                  dataMode === 'supabase' ? 'bg-[#15803D]' : 'bg-[#D97706]'
                }`}
              />
              {dataMode === 'supabase' ? 'Dokploy Supabase Live' : 'Mode Staging Lokal'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 min-h-10 px-3 sm:px-3.5 rounded-xl border border-[var(--color-border-subtle)] bg-white text-xs font-semibold text-[var(--color-ink-900)] hover:border-[var(--color-ink-950)]"
            >
              <span>Lihat Web</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="min-h-10 px-3 rounded-xl bg-[var(--color-surface-100)] text-xs font-semibold text-[var(--color-ink-700)] hover:text-[#9B1C1C] hover:bg-[#FBEFEF]"
            >
              Keluar
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 border-t border-[var(--color-surface-100)] overflow-x-auto no-scrollbar">
          <nav className="flex items-center gap-1 sm:gap-2 py-2" aria-label="Menu Admin">
            {[
              { id: 'overview', label: 'Ringkasan' },
              { id: 'catalog', label: `Katalog Produk (${products.length})` },
              { id: 'promo', label: 'Promo & Pengaturan' },
              { id: 'orders', label: `Lead & Pesanan WA (${orders.length})` },
              { id: 'samples', label: `Klaim Free Vial (${sampleClaims.length})` },
              { id: 'supabase', label: 'Dokploy Supabase' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-9 px-3.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'bg-[var(--color-ink-950)] text-white'
                    : 'text-[var(--color-ink-700)] hover:bg-[var(--color-surface-100)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {loading && (
          <div className="p-4 rounded-2xl bg-white border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink-600)]">
            Memuat data SCENTPLUS...
          </div>
        )}

        {/* TAB 1: RINGKASAN */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
              <div className="rounded-2xl bg-white border border-[var(--color-border-subtle)] p-4 sm:p-5">
                <p className="text-xs font-semibold text-[var(--color-ink-600)]">Produk Aktif</p>
                <p className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-extrabold text-[var(--color-ink-950)] mt-1">
                  {stats.activeCount} <span className="text-sm font-medium text-[var(--color-ink-600)]">/ {products.length}</span>
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-[var(--color-border-subtle)] p-4 sm:p-5">
                <p className="text-xs font-semibold text-[var(--color-ink-600)]">Total Varian Ukuran</p>
                <p className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-extrabold text-[var(--color-ink-950)] mt-1">
                  {stats.totalVariants}
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-[var(--color-border-subtle)] p-4 sm:p-5">
                <p className="text-xs font-semibold text-[var(--color-ink-600)]">Favorit Aktif</p>
                <p className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-extrabold text-[#B9382C] mt-1 tabular-nums">
                  {favoriteStats.totalLikes}
                </p>
                {favoriteStats.totalAddClicks > favoriteStats.totalLikes && (
                  <p className="text-[11px] text-[var(--color-ink-600)] mt-0.5 tabular-nums">
                    {favoriteStats.totalAddClicks} total klik like
                  </p>
                )}
              </div>
              <div className="rounded-2xl bg-white border border-[var(--color-border-subtle)] p-4 sm:p-5">
                <p className="text-xs font-semibold text-[var(--color-ink-600)]">Lead Checkout WA</p>
                <p className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-extrabold text-[var(--color-accent-900)] mt-1">
                  {stats.totalOrders}
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-[var(--color-border-subtle)] p-4 sm:p-5 col-span-2 sm:col-span-1">
                <p className="text-xs font-semibold text-[var(--color-ink-600)]">Estimasi Nilai Lead</p>
                <p className="font-[family-name:var(--font-display)] text-xl sm:text-2xl font-extrabold text-[var(--color-ink-950)] mt-1 tabular-nums">
                  {formatRupiah(stats.leadRevenue)}
                </p>
              </div>
            </div>

            {/* LEADERBOARD VARIAN PALING BANYAK DIFAVORITKAN */}
            <div className="rounded-2xl bg-white border border-[var(--color-border-subtle)] p-5 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <div>
                  <div className="inline-flex items-center gap-2">
                    <span className="w-7 h-7 rounded-full bg-[#FBEFEF] text-[#B9382C] flex items-center justify-center">
                      <HeartIcon filled className="w-4 h-4" />
                    </span>
                    <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[var(--color-ink-950)]">
                      Varian Paling Banyak Difavoritkan
                    </h2>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E7F3EE] text-[#153E30] text-[11px] font-semibold">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#15803D]" />
                      Auto-Sync
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--color-ink-600)] mt-1">
                    Peringkat otomatis diperbarui setiap ada pengunjung yang menyimpan atau menghapus parfum dari favorit.
                  </p>
                </div>
                <div className="flex items-center gap-2 self-start sm:self-auto">
                  {favoriteStats.ranking.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearFavoriteStats}
                      className="min-h-9 px-3 rounded-xl border border-[#F5C6C6] bg-[#FBEFEF] text-xs font-semibold text-[#9B1C1C] hover:bg-[#F8DCDC]"
                    >
                      Reset
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => refreshLiveAnalytics(session?.accessToken)}
                    className="min-h-9 px-3.5 rounded-xl border border-[var(--color-border-subtle)] bg-white text-xs font-semibold text-[var(--color-ink-950)] hover:border-[var(--color-ink-950)]"
                  >
                    Muat Ulang
                  </button>
                </div>
              </div>

              {favoriteStats.ranking.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--color-border-subtle)] bg-[var(--color-surface-50)] py-8 px-4 text-center">
                  <p className="text-sm font-semibold text-[var(--color-ink-900)]">
                    Belum ada data parfum favorit
                  </p>
                  <p className="text-xs text-[var(--color-ink-600)] mt-1 max-w-md mx-auto">
                    Data peringkat akan muncul otomatis begitu pengunjung menekan tombol hati (Favorit) pada kartu produk di storefront.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {favoriteStats.ranking.slice(0, 10).map((entry, idx) => {
                    const matchedProduct = products.find((p) => p.id === entry.productId);
                    const topCount = favoriteStats.ranking[0]?.count || 1;
                    const pct = Math.max(8, Math.round((entry.count / topCount) * 100));
                    return (
                      <div
                        key={entry.productId}
                        className="flex items-center gap-3 sm:gap-4 p-3 rounded-xl bg-[var(--color-surface-50)] border border-[var(--color-border-subtle)]"
                      >
                        <span
                          className={`w-7 h-7 rounded-full text-xs font-extrabold flex items-center justify-center shrink-0 tabular-nums ${
                            idx === 0
                              ? 'bg-[var(--color-ink-950)] text-white'
                              : 'bg-white border border-[var(--color-border-subtle)] text-[var(--color-ink-700)]'
                          }`}
                        >
                          #{idx + 1}
                        </span>

                        {matchedProduct?.image && (
                          <div className="w-10 h-10 rounded-lg bg-white border border-[var(--color-border-subtle)] flex items-center justify-center p-1 shrink-0 overflow-hidden">
                            <img
                              src={matchedProduct.image}
                              alt={entry.productName}
                              className="w-full h-full object-contain"
                            />
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-bold text-[var(--color-ink-950)] truncate">
                              {matchedProduct?.name || entry.productName}
                            </p>
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#B9382C] shrink-0 tabular-nums">
                              <HeartIcon filled className="w-3.5 h-3.5" />
                              {entry.count}
                            </span>
                          </div>
                          {matchedProduct?.scentFamily && (
                            <p className="text-[11px] text-[var(--color-ink-600)] truncate">
                              {matchedProduct.scentFamily}
                            </p>
                          )}
                          <div className="mt-1.5 h-1.5 w-full rounded-full bg-white overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[var(--color-accent-900)] transition-all duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-white border border-[var(--color-border-subtle)] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[var(--color-ink-950)]">
                  Aksi Cepat Katalog &amp; Backup
                </h2>
                <p className="text-xs sm:text-sm text-[var(--color-ink-600)] mt-1">
                  Semua perubahan di mode staging tersimpan aman di browser ini dan langsung tampil di halaman Storefront.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('catalog');
                    setEditingProduct({});
                  }}
                  className="inline-flex items-center gap-1.5 min-h-10 px-4 rounded-xl bg-[var(--color-accent-900)] text-white text-xs font-semibold hover:bg-[var(--color-accent-800)]"
                >
                  <PlusIcon className="w-4 h-4" />
                  <span>Produk Baru</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="min-h-10 px-4 rounded-xl border border-[var(--color-border-subtle)] bg-white text-xs font-semibold text-[var(--color-ink-950)] hover:border-[var(--color-ink-950)]"
                >
                  Export Backup JSON
                </button>
                <button
                  type="button"
                  onClick={handleResetDefault}
                  className="min-h-10 px-4 rounded-xl border border-[#F5C6C6] bg-[#FBEFEF] text-xs font-semibold text-[#9B1C1C]"
                >
                  Reset ke Default
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: KATALOG PRODUK */}
        {activeTab === 'catalog' && (
          <div className="space-y-4">
            {sbConfig.enabled && missingDefaultsCount > 0 && (
              <div className="rounded-2xl bg-[#FCF7E8] border border-[#EBC254] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs sm:text-sm font-bold text-[#1C1917]">
                    Ada {missingDefaultsCount} produk bawaan SCENTPLUS yang belum masuk ke database Supabase.
                  </p>
                  <p className="text-xs text-[#57534E] mt-0.5">
                    Klik tombol di samping untuk mengembalikan semua produk tanpa menimpa editan yang sudah tersimpan.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSeedSupabase}
                  className="min-h-10 px-4 rounded-xl bg-[var(--color-ink-950)] text-white text-xs font-bold hover:bg-[var(--color-accent-900)] shrink-0 disabled:opacity-50"
                >
                  {saving ? 'Menyinkronkan...' : `Pulihkan ${missingDefaultsCount} Produk Sekarang`}
                </button>
              </div>
            )}

            <div className="rounded-2xl bg-white border border-[var(--color-border-subtle)] p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-col sm:flex-row gap-2.5 flex-1">
                <div className="relative flex-1 max-w-sm">
                  <SearchIcon className="w-4 h-4 text-[var(--color-ink-600)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari nama produk atau notes..."
                    className="w-full h-10 pl-10 pr-3 rounded-xl border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink-950)]"
                  />
                </div>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="h-10 px-3 rounded-xl border border-[var(--color-border-subtle)] bg-white text-xs font-semibold text-[var(--color-ink-900)]"
                >
                  <option value="all">Semua Kategori</option>
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => setEditingProduct({})}
                className="inline-flex items-center justify-center gap-1.5 min-h-10 px-4 rounded-xl bg-[var(--color-ink-950)] text-white text-xs sm:text-sm font-semibold hover:bg-[var(--color-accent-900)] shrink-0"
              >
                <PlusIcon className="w-4 h-4" />
                <span>Tambah Produk</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredProducts.map((p) => {
                const catName = CATEGORIES.find((c) => c.id === p.category)?.name || p.category;
                return (
                  <div
                    key={p.id}
                    className={`rounded-2xl bg-white border p-4 flex flex-col justify-between gap-3 transition-opacity ${
                      p.isActive === false
                        ? 'border-dashed border-[var(--color-border-subtle)] opacity-70'
                        : 'border-[var(--color-border-subtle)]'
                    }`}
                  >
                    <div className="flex gap-3.5">
                      <div className="w-20 h-20 rounded-xl bg-[var(--color-surface-50)] border border-[var(--color-border-subtle)] overflow-hidden shrink-0 flex items-center justify-center p-1.5">
                        <img src={p.image} alt={p.name} className="w-full h-full object-contain" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[11px] font-semibold text-[var(--color-ink-600)]">
                              {catName} &middot; {p.gender}
                            </p>
                            <h3 className="text-base font-bold text-[var(--color-ink-950)] truncate">
                              {p.name}
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleToggleActive(p)}
                            className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                              p.isActive !== false
                                ? 'bg-[#E7F3EE] text-[#153E30]'
                                : 'bg-[var(--color-surface-100)] text-[var(--color-ink-600)]'
                            }`}
                          >
                            {p.isActive !== false ? 'Aktif' : 'Draft'}
                          </button>
                        </div>

                        <p className="text-xs text-[var(--color-ink-600)] line-clamp-1 mt-0.5">
                          {p.scentFamily}
                        </p>

                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {(p.variants || []).map((v) => (
                            <span
                              key={v.size}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--color-surface-50)] border border-[var(--color-border-subtle)] text-[11px] font-semibold text-[var(--color-ink-900)] tabular-nums"
                            >
                              <span>{v.size}:</span>
                              <strong>{formatRupiah(v.price)}</strong>
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[var(--color-surface-100)] flex items-center justify-between gap-2">
                      <select
                        value={p.stockStatus || 'available'}
                        onChange={(e) => handleChangeStockStatus(p, e.target.value)}
                        aria-label={`Status stok ${p.name}`}
                        className={`h-9 px-2.5 rounded-lg text-xs font-bold border border-transparent ${
                          STOCK_STATUS_META[p.stockStatus || 'available']?.cls
                        }`}
                      >
                        <option value="available">Stok: Tersedia</option>
                        <option value="preorder">Stok: Pre-Order</option>
                        <option value="soldout">Stok: Habis</option>
                      </select>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingProduct(p)}
                          className="min-h-9 px-3.5 rounded-xl border border-[var(--color-border-subtle)] bg-white text-xs font-bold text-[var(--color-ink-950)] hover:border-[var(--color-ink-950)]"
                        >
                          Edit Produk
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p)}
                          aria-label={`Hapus ${p.name}`}
                          className="w-9 h-9 rounded-xl flex items-center justify-center text-[var(--color-ink-600)] hover:text-[#C53030] hover:bg-[#FBEFEF]"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: PROMO & PENGATURAN TOKO */}
        {activeTab === 'promo' && settings && (
          <form onSubmit={handleSaveSettingsAndPromos} className="space-y-6">
            <div className="rounded-2xl bg-white border border-[var(--color-border-subtle)] p-5 sm:p-6 space-y-4">
              <div>
                <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[var(--color-ink-950)]">
                  Pengaturan WACommerce &amp; Kontak Resmi
                </h2>
                <p className="text-xs text-[var(--color-ink-600)] mt-0.5">
                  Perubahan di sini otomatis memperbarui tombol Checkout WA, Header, dan Footer.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[var(--color-ink-900)] mb-1.5">
                    Nomor WA CS (Format 628xxx)
                  </label>
                  <input
                    type="text"
                    value={settings.whatsappCsNumber}
                    onChange={(e) => setSettings((s) => ({ ...s, whatsappCsNumber: e.target.value }))}
                    className="w-full h-11 px-3.5 rounded-xl border border-[var(--color-border-subtle)] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--color-ink-900)] mb-1.5">
                    Tampilan Nomor WA CS
                  </label>
                  <input
                    type="text"
                    value={settings.whatsappCsDisplay}
                    onChange={(e) => setSettings((s) => ({ ...s, whatsappCsDisplay: e.target.value }))}
                    className="w-full h-11 px-3.5 rounded-xl border border-[var(--color-border-subtle)] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--color-ink-900)] mb-1.5">
                    Email Resmi
                  </label>
                  <input
                    type="email"
                    value={settings.email}
                    onChange={(e) => setSettings((s) => ({ ...s, email: e.target.value }))}
                    className="w-full h-11 px-3.5 rounded-xl border border-[var(--color-border-subtle)] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--color-ink-900)] mb-1.5">
                    Kode Promo Keranjang
                  </label>
                  <input
                    type="text"
                    value={settings.promoCode}
                    onChange={(e) => setSettings((s) => ({ ...s, promoCode: e.target.value.toUpperCase() }))}
                    className="w-full h-11 px-3.5 rounded-xl border border-[var(--color-border-subtle)] text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--color-ink-900)] mb-1.5">
                    Persentase Diskon (0.1 = 10%)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="0.9"
                    value={settings.promoDiscountRate}
                    onChange={(e) => setSettings((s) => ({ ...s, promoDiscountRate: Number(e.target.value) || 0 }))}
                    className="w-full h-11 px-3.5 rounded-xl border border-[var(--color-border-subtle)] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--color-ink-900)] mb-1.5">
                    Minimal Gratis Ongkir (Rp)
                  </label>
                  <input
                    type="number"
                    step="10000"
                    value={settings.freeShippingThreshold}
                    onChange={(e) => setSettings((s) => ({ ...s, freeShippingThreshold: Number(e.target.value) || 0 }))}
                    className="w-full h-11 px-3.5 rounded-xl border border-[var(--color-border-subtle)] text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-[var(--color-border-subtle)] p-5 sm:p-6 space-y-4">
              <div>
                <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[var(--color-ink-950)]">
                  3 Kartu Promo Homepage
                </h2>
                <p className="text-xs text-[var(--color-ink-600)] mt-0.5">
                  Saat ini berstatus &ldquo;Promo Coming Soon&rdquo;. Kapan pun ada promo resmi, ubah judul &amp; deskripsinya langsung di sini.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {promos.map((promo, idx) => (
                  <div key={promo.id} className="p-4 rounded-2xl bg-[var(--color-surface-50)] border border-[var(--color-border-subtle)] space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[var(--color-ink-950)]">
                        Kartu Promo #{idx + 1}
                      </span>
                      <img src={promo.image} alt={promo.alt} className="w-8 h-8 object-contain" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[var(--color-ink-700)] mb-1">
                        Judul Kartu
                      </label>
                      <input
                        type="text"
                        value={promo.title}
                        onChange={(e) =>
                          setPromos((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, title: e.target.value } : item))
                          )
                        }
                        className="w-full h-10 px-3 rounded-xl border border-[var(--color-border-subtle)] bg-white text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[var(--color-ink-700)] mb-1">
                        Deskripsi Singkat
                      </label>
                      <textarea
                        rows={2}
                        value={promo.description}
                        onChange={(e) =>
                          setPromos((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, description: e.target.value } : item))
                          )
                        }
                        className="w-full p-2.5 rounded-xl border border-[var(--color-border-subtle)] bg-white text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-bold text-[var(--color-ink-700)] mb-1">
                          Foto Botol
                        </label>
                        <select
                          value={promo.image}
                          onChange={(e) =>
                            setPromos((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, image: e.target.value } : item))
                            )
                          }
                          className="w-full h-9 px-2 rounded-lg border border-[var(--color-border-subtle)] bg-white text-[11px]"
                        >
                          {AVAILABLE_BOTTLE_IMAGES.map((img) => (
                            <option key={img.url} value={img.url}>
                              {img.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[var(--color-ink-700)] mb-1">
                          Aksi Tombol
                        </label>
                        <select
                          value={promo.actionType || 'catalog'}
                          onChange={(e) =>
                            setPromos((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, actionType: e.target.value } : item))
                            )
                          }
                          className="w-full h-9 px-2 rounded-lg border border-[var(--color-border-subtle)] bg-white text-[11px]"
                        >
                          <option value="catalog">Ke Katalog</option>
                          <option value="promo">Klaim Kode Promo</option>
                          <option value="whatsapp">Chat CS WA</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="min-h-11 px-6 rounded-xl bg-[var(--color-accent-900)] text-white text-sm font-semibold hover:bg-[var(--color-accent-800)] disabled:opacity-60"
              >
                {saving ? 'Menyimpan...' : 'Simpan Pengaturan & Promo'}
              </button>
            </div>
          </form>
        )}

        {/* TAB 4: LEAD & PESANAN WA */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-white border border-[var(--color-border-subtle)] p-5">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[var(--color-ink-950)]">
                Lead Recovery &amp; Log Checkout WACommerce
              </h2>
              <p className="text-xs sm:text-sm text-[var(--color-ink-600)] mt-1">
                Setiap pembeli yang klik &ldquo;Kirim ke CS WhatsApp&rdquo; di storefront otomatis tercatat di sini sebelum diarahkan ke WhatsApp agar tidak ada calon pembeli yang hilang.
              </p>
            </div>

            {orders.length === 0 ? (
              <div className="rounded-2xl bg-white border border-[var(--color-border-subtle)] p-10 text-center">
                <p className="text-sm font-bold text-[var(--color-ink-950)]">
                  Belum ada data lead checkout yang masuk
                </p>
                <p className="text-xs text-[var(--color-ink-600)] mt-1">
                  Coba lakukan simulasi checkout di Storefront (/) lalu kembali ke tab ini untuk melihat data pesanan terekam otomatis.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((order) => {
                  const cleanPhone = String(order.customer_phone || '').replace(/[^0-9]/g, '').replace(/^0/, '62');
                  const followUpUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                    `Halo Kak ${order.customer_name}, kami dari CS SCENTPLUS Official ingin follow up pesanan ${order.order_code} (${formatRupiah(
                      order.total
                    )}). Ada yang bisa kami bantu proses hari ini?`
                  )}`;
                  const meta = ORDER_STATUS_META[order.status] || ORDER_STATUS_META.redirected_wa;
                  return (
                    <div
                      key={order.id}
                      className="rounded-2xl bg-white border border-[var(--color-border-subtle)] p-4 sm:p-5 space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-extrabold text-[var(--color-ink-950)]">
                              {order.order_code}
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${meta.cls}`}>
                              {meta.label}
                            </span>
                          </div>
                          <p className="text-sm font-bold text-[var(--color-ink-950)] mt-1">
                            {order.customer_name} &middot;{' '}
                            <span className="font-medium text-[var(--color-ink-700)]">
                              {order.customer_phone}
                            </span>
                          </p>
                          <p className="text-xs text-[var(--color-ink-600)] mt-0.5">
                            {order.customer_address}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={order.status}
                            onChange={(e) => handleOrderStatusChange(order.id, e.target.value)}
                            className="h-9 px-2.5 rounded-xl border border-[var(--color-border-subtle)] bg-white text-xs font-semibold"
                          >
                            {Object.entries(ORDER_STATUS_META).map(([k, v]) => (
                              <option key={k} value={k}>
                                {v.label}
                              </option>
                            ))}
                          </select>
                          <a
                            href={followUpUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 min-h-9 px-3 rounded-xl bg-[#15803D] text-white text-xs font-semibold hover:bg-[#166534]"
                          >
                            <WhatsAppIcon className="w-3.5 h-3.5" />
                            <span>Follow Up WA</span>
                          </a>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[var(--color-surface-100)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <div className="flex flex-wrap gap-1.5">
                          {(order.items || []).map((item, idx) => (
                            <span
                              key={idx}
                              className="px-2.5 py-1 rounded-lg bg-[var(--color-surface-50)] border border-[var(--color-border-subtle)] font-semibold text-[var(--color-ink-900)]"
                            >
                              {item.name} ({item.size}) &times; {item.quantity}
                            </span>
                          ))}
                        </div>
                        <p className="text-sm font-extrabold text-[var(--color-ink-950)] tabular-nums shrink-0">
                          Total: {formatRupiah(order.total)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: KLAIM FREE VIAL (CDP) */}
        {activeTab === 'samples' && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-white border border-[var(--color-border-subtle)] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[var(--color-ink-950)]">
                  Data Klaim Free Vial 5ml (CDP)
                </h2>
                <p className="text-xs text-[var(--color-ink-600)] mt-0.5">
                  Tersimpan di tabel terpisah <code>sample_claims</code> Supabase. Siap diexport ke CSV untuk tim marketing &amp; CS.
                </p>
              </div>
              <button
                type="button"
                disabled={sampleClaims.length === 0}
                onClick={() => {
                  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
                  const header = ['Nama Lengkap', 'No. Telepon', 'Sosmed', 'Varian', 'Status', 'Tanggal'].join(',');
                  const rows = sampleClaims.map((c) =>
                    [
                      esc(c.full_name),
                      esc(c.phone),
                      esc(c.social_handle),
                      esc(c.preferred_scent || 'Random (Sesuai Stok)'),
                      esc(c.status || 'new'),
                      esc(c.created_at ? new Date(c.created_at).toLocaleString('id-ID') : ''),
                    ].join(',')
                  );
                  const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `scentplus-free-vial-cdp-${new Date().toISOString().slice(0, 10)}.csv`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="min-h-10 px-4 rounded-xl bg-[var(--color-ink-950)] text-white text-xs font-semibold hover:bg-[var(--color-accent-900)] disabled:opacity-40 transition-colors shrink-0"
              >
                Export CSV ({sampleClaims.length})
              </button>
            </div>

            {sampleClaims.length === 0 ? (
              <div className="rounded-2xl bg-white border border-[var(--color-border-subtle)] p-8 text-center">
                <p className="text-sm font-bold text-[var(--color-ink-950)]">
                  Belum ada data klaim Free Vial 5ml
                </p>
                <p className="text-xs text-[var(--color-ink-600)] mt-1">
                  Data otomatis masuk ke sini setelah pengunjung mengisi form di kartu promo Gratis Vial 5ml.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {sampleClaims.map((claim) => {
                  const cleanWa = String(claim.phone || '').replace(/[^\d]/g, '').replace(/^0/, '62');
                  return (
                    <div
                      key={claim.id}
                      className="rounded-2xl bg-white border border-[var(--color-border-subtle)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-[var(--color-ink-950)]">{claim.full_name}</span>
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[var(--color-surface-100)] text-[var(--color-ink-700)]">
                            {claim.social_handle}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--color-ink-600)]">
                          WA: <span className="font-semibold text-[var(--color-ink-900)]">{claim.phone}</span> &middot;{' '}
                          {claim.created_at ? new Date(claim.created_at).toLocaleString('id-ID') : ''}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          value={claim.status || 'new'}
                          onChange={async (e) => {
                            try {
                              const next = await updateSampleClaimStatus(
                                claim.id,
                                e.target.value,
                                sampleClaims,
                                session?.accessToken
                              );
                              setSampleClaims(next);
                              showToast('Status klaim diperbarui.');
                            } catch (err) {
                              showToast(err.message || 'Gagal mengubah status klaim.');
                            }
                          }}
                          className="h-9 px-2.5 rounded-lg border border-[var(--color-border-subtle)] bg-white text-xs font-semibold text-[var(--color-ink-900)]"
                        >
                          <option value="new">Baru</option>
                          <option value="verified">Terverifikasi WA</option>
                          <option value="shipped">Sudah Dikirim</option>
                          <option value="cancelled">Batal</option>
                        </select>
                        {cleanWa && (
                          <a
                            href={`https://wa.me/${cleanWa}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="h-9 px-3 rounded-lg bg-[#15803D] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#166534] transition-colors"
                          >
                            <WhatsAppIcon className="w-3.5 h-3.5" />
                            <span>Chat WA</span>
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 6: DOKPLOY SUPABASE */}
        {activeTab === 'supabase' && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-white border border-[var(--color-border-subtle)] p-5 sm:p-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[var(--color-ink-950)]">
                    Koneksi Backend Dokploy Supabase
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--color-ink-600)] mt-1">
                    Hubungkan <code>VITE_SUPABASE_URL</code> dan <code>VITE_SUPABASE_ANON_KEY</code> di Vercel Environment Variables agar semua edit di Admin Panel langsung tersimpan di PostgreSQL untuk seluruh pengunjung.
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold shrink-0 ${
                    sbConfig.enabled ? 'bg-[#E7F3EE] text-[#153E30]' : 'bg-[#FCF7E8] text-[#854D0E]'
                  }`}
                >
                  <CheckCircleIcon className="w-4 h-4" />
                  {sbConfig.enabled ? 'Terhubung' : 'Belum Dikonfigurasi'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-[var(--color-surface-50)] border border-[var(--color-border-subtle)]">
                  <p className="font-bold text-[var(--color-ink-900)]">VITE_SUPABASE_URL</p>
                  <p className="mt-1 font-mono text-[var(--color-ink-700)] break-all">
                    {sbConfig.url || '(belum diisi di .env / Vercel)'}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-[var(--color-surface-50)] border border-[var(--color-border-subtle)]">
                  <p className="font-bold text-[var(--color-ink-900)]">VITE_SUPABASE_ANON_KEY</p>
                  <p className="mt-1 font-mono text-[var(--color-ink-700)]">
                    {sbConfig.anonKey ? `${sbConfig.anonKey.slice(0, 18)}••••••••` : '(belum diisi di .env / Vercel)'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={!sbConfig.enabled || saving}
                  onClick={handleSeedSupabase}
                  className="min-h-10 px-4 rounded-xl bg-[var(--color-accent-900)] text-white text-xs font-semibold hover:bg-[var(--color-accent-800)] disabled:opacity-40"
                >
                  {saving
                    ? 'Menyinkronkan...'
                    : `Seed & Pulihkan ${Math.max(products.length, defaultProducts.length)} Produk ke Supabase`}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(SQL_SCHEMA_SNIPPET);
                    showToast('Cuplikan SQL disalin! File lengkap ada di supabase/schema.sql.');
                  }}
                  className="min-h-10 px-4 rounded-xl border border-[var(--color-border-subtle)] bg-white text-xs font-semibold text-[var(--color-ink-950)] hover:border-[var(--color-ink-950)]"
                >
                  Copy Info SQL Schema
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-[var(--color-border-subtle)] p-5 sm:p-6">
              <h3 className="text-sm font-bold text-[var(--color-ink-950)] mb-2">
                Langkah Aktivasi Database Live (5 Menit)
              </h3>
              <ol className="list-decimal list-inside space-y-1.5 text-xs sm:text-sm text-[var(--color-ink-700)]">
                <li>Jalankan seluruh isi file <code>supabase/schema.sql</code> di SQL Editor Supabase Studio Dokploy (termasuk Row Level Security).</li>
                <li>Buat 1 akun admin di menu <strong>Authentication → Users</strong> pada Supabase Studio.</li>
                <li>Masukkan <code>VITE_SUPABASE_URL</code> dan <code>VITE_SUPABASE_ANON_KEY</code> di <strong>Vercel → Project Settings → Environment Variables</strong>.</li>
                <li>Login kembali ke <code>/admin</code> pakai email &amp; password tersebut, lalu klik tombol <strong>Seed Produk Aktif ke Supabase</strong>.</li>
              </ol>
            </div>
          </div>
        )}
      </main>

      {editingProduct !== null && (
        <ProductEditorModal
          product={editingProduct}
          accessToken={session?.accessToken}
          onClose={() => setEditingProduct(null)}
          onSave={handleSaveProduct}
          saving={saving}
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm px-4 py-3 rounded-xl bg-[var(--color-ink-950)] text-white text-sm font-medium shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
