import React, { useState, useMemo, useEffect, useCallback, useDeferredValue, Suspense, lazy } from 'react';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import CategorySection from './components/CategorySection';
import ProductCard from './components/ProductCard';
import ScentFinder from './components/ScentFinder';
import {
  MidEditorialBanner,
  PromoCardsRow,
  MarketplaceBanner,
} from './components/PromoBanners';
import {
  BrandTrustSection,
  FaqSection,
} from './components/BrandAndFaqSections';
import {
  ScentDetailModal,
  CartDrawer,
  WishlistDrawer,
  InfoModal,
} from './components/DrawersAndModals';
import Footer from './components/Footer';
import { ArrowRightIcon, BagIcon, WhatsAppIcon } from './components/Icons';
import { CATEGORIES } from './data/catalog';
import { STORE_CONFIG, formatRupiah } from './config/store';
import { getCachedStoreData, loadStoreData, recordFavoriteEvent } from './lib/storeRepository';

const WISHLIST_STORAGE_KEY = 'scentplus_user_wishlist_v1';
const CART_STORAGE_KEY = 'scentplus_user_cart_v1';

const AdminPanel = lazy(() => import('./admin/AdminPanel'));

const DEFAULT_PAGE_TITLE = 'SCENTPLUS Official Store - Extrait de Parfum & Koleksi Aroma Khas';

function parseStorefrontRoute() {
  if (typeof window === 'undefined') return { productId: null, categoryId: null };
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const prodMatch = /^\/produk\/([^/]+)$/.exec(path);
  if (prodMatch) {
    return { productId: decodeURIComponent(prodMatch[1]), categoryId: null };
  }
  const catMatch = /^\/koleksi\/([^/]+)$/.exec(path);
  if (catMatch) {
    const rawCat = decodeURIComponent(catMatch[1]);
    const valid = CATEGORIES.some((c) => c.id === rawCat);
    return { productId: null, categoryId: valid ? rawCat : null };
  }
  return { productId: null, categoryId: null };
}

function checkIsAdminRoute() {
  if (typeof window === 'undefined') return false;
  return (
    window.location.pathname.startsWith('/admin') ||
    window.location.search.includes('admin=1') ||
    window.location.hash === '#admin'
  );
}

function SectionHeading({ title, actionLabel, onAction }) {
  return (
    <div className="flex items-center justify-between gap-4 mb-5">
      <h2 className="font-[family-name:var(--font-display)] text-xl sm:text-2xl font-bold text-[var(--color-ink-950)]">
        {title}
      </h2>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex items-center gap-2 min-h-11 pl-4 pr-1.5 py-1 rounded-full bg-[var(--color-ink-950)] text-white text-xs sm:text-sm font-semibold hover:bg-[var(--color-accent-900)] transition-colors shrink-0"
        >
          <span>{actionLabel}</span>
          <span className="w-7 h-7 rounded-full bg-white text-[var(--color-ink-950)] flex items-center justify-center">
            <ArrowRightIcon className="w-3.5 h-3.5" />
          </span>
        </button>
      )}
    </div>
  );
}

export default function App() {
  const [isAdminRoute, setIsAdminRoute] = useState(checkIsAdminRoute);
  const initialCache = useMemo(() => getCachedStoreData(), []);
  const [products, setProducts] = useState(initialCache.products);
  const [promos, setPromos] = useState(initialCache.promos);
  const [storeSettings, setStoreSettings] = useState(initialCache.settings);

  const [cart, setCart] = useState(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : {};
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  });
  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState(() => parseStorefrontRoute().categoryId || 'all');
  const [showAllCatalog, setShowAllCatalog] = useState(false);

  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [infoTopic, setInfoTopic] = useState(null);
  const [inspected, setInspected] = useState(() => {
    const { productId } = parseStorefrontRoute();
    if (!productId) return null;
    const found = initialCache.products.find((p) => p.id === productId);
    if (!found) return null;
    return { product: found, variant: found.variants[found.variants.length - 1] };
  });
  // Klaim Free Vial 5ml langsung ke CS WhatsApp (tanpa form)
  const openSampleClaimWhatsApp = () => {
    const waNumber = storeSettings?.whatsappCsNumber || STORE_CONFIG.whatsappCsNumber;
    const message = `Halo CS SCENTPLUS, saya ingin klaim Free Vial 5ml:\n• Vial 5ml: Random sesuai stok`;
    window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  };
  const [promoApplied, setPromoApplied] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    const syncData = async () => {
      const data = await loadStoreData({ includeInactive: false });
      if (Array.isArray(data.products) && data.products.length > 0) {
        setProducts(data.products);
      }
      if (Array.isArray(data.promos) && data.promos.length > 0) {
        setPromos(data.promos);
      }
      if (data.settings) {
        setStoreSettings(data.settings);
      }
    };
    syncData();
    window.addEventListener('scentplus:data-updated', syncData);
    window.addEventListener('storage', syncData);
    return () => {
      window.removeEventListener('scentplus:data-updated', syncData);
      window.removeEventListener('storage', syncData);
    };
  }, []);

  useEffect(() => {
    const syncRouteFromUrl = () => {
      setIsAdminRoute(checkIsAdminRoute());
      if (checkIsAdminRoute()) return;
      const { productId, categoryId } = parseStorefrontRoute();
      if (productId) {
        const found = products.find((p) => p.id === productId);
        if (found) {
          setInspected({ product: found, variant: found.variants[found.variants.length - 1] });
          return;
        }
      }
      setInspected(null);
      setActiveCategory(categoryId || 'all');
    };
    window.addEventListener('popstate', syncRouteFromUrl);
    window.addEventListener('hashchange', syncRouteFromUrl);
    return () => {
      window.removeEventListener('popstate', syncRouteFromUrl);
      window.removeEventListener('hashchange', syncRouteFromUrl);
    };
  }, [products]);

  useEffect(() => {
    if (isAdminRoute) return;
    if (inspected?.product) {
      document.title = `${inspected.product.name} ${inspected.product.line} — SCENTPLUS Official`;
      return;
    }
    if (activeCategory !== 'all') {
      const cat = CATEGORIES.find((c) => c.id === activeCategory);
      if (cat) {
        document.title = `Koleksi ${cat.name} — Extrait de Parfum SCENTPLUS Official`;
        return;
      }
    }
    document.title = DEFAULT_PAGE_TITLE;
  }, [isAdminRoute, inspected, activeCategory]);

  useEffect(() => {
    const { categoryId } = parseStorefrontRoute();
    if (!categoryId) return;
    const timer = window.setTimeout(() => {
      const el = document.getElementById('koleksi');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 150);
    return () => window.clearTimeout(timer);
  }, []);

  const handleExitAdmin = () => {
    window.history.pushState({}, '', '/');
    setIsAdminRoute(false);
  };

  const showToast = useCallback((message) => {
    setToast(message);
    window.clearTimeout(window.__scentplusToastTimer);
    window.__scentplusToastTimer = window.setTimeout(() => setToast(''), 2800);
  }, []);

  const getCartQty = useCallback((productId, size) => cart[`${productId}__${size}`] || 0, [cart]);

  const handleAddToCart = useCallback(
    (product, variant) => {
      const key = `${product.id}__${variant.size}`;
      setCart((prev) => ({
        ...prev,
        [key]: (prev[key] || 0) + 1,
      }));
      showToast(`${product.name} (${variant.size}) masuk ke keranjang.`);
    },
    [showToast]
  );

  const handleDecreaseCart = useCallback((productId, size) => {
    const key = `${productId}__${size}`;
    setCart((prev) => {
      const current = prev[key] || 0;
      if (current <= 1) {
        const next = { ...prev };
        delete next[key];
        return next;
      }
      return { ...prev, [key]: current - 1 };
    });
  }, []);

  const handleRemoveCartItem = useCallback((key) => {
    setCart((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore storage errors
    }
  }, [wishlist]);

  const handleInspectProduct = useCallback((product, variant) => {
    setInspected({
      product,
      variant: variant || product.variants[product.variants.length - 1],
    });
    const nextPath = `/produk/${encodeURIComponent(product.id)}`;
    if (typeof window !== 'undefined' && window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
  }, []);

  const handleCloseInspect = useCallback(() => {
    setInspected(null);
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/produk/')) {
      const backPath = activeCategory !== 'all' ? `/koleksi/${encodeURIComponent(activeCategory)}` : '/';
      window.history.pushState({}, '', backPath);
    }
  }, [activeCategory]);

  const handleToggleWishlist = useCallback(
    (productId) => {
      const exists = wishlist.includes(productId);
      setWishlist((prev) =>
        prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
      );
      const item = products.find((p) => p.id === productId);
      if (item) {
        recordFavoriteEvent(item, exists ? 'remove' : 'add');
        showToast(
          exists
            ? `${item.name} dihapus dari favorit.`
            : `${item.name} disimpan ke favorit.`
        );
      }
    },
    [products, wishlist, showToast]
  );

  const handleSelectCategory = (categoryId) => {
    const nextCategory = activeCategory === categoryId ? 'all' : categoryId;
    setActiveCategory(nextCategory);
    setSearchQuery('');
    if (typeof window !== 'undefined' && !checkIsAdminRoute()) {
      const nextPath = nextCategory === 'all' ? '/' : `/koleksi/${encodeURIComponent(nextCategory)}`;
      if (window.location.pathname !== nextPath) {
        window.history.pushState({}, '', nextPath);
      }
    }
    const el = document.getElementById('koleksi');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleResetFilters = () => {
    setActiveCategory('all');
    setSearchQuery('');
    setShowAllCatalog(false);
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/koleksi/')) {
      window.history.pushState({}, '', '/');
    }
  };

  const handleClaimPromo = () => {
    setPromoApplied(true);
    setCartOpen(true);
    showToast(`Kode promo ${STORE_CONFIG.promoCode} (diskon 10%) telah aktif.`);
  };

  const cartItems = useMemo(() => {
    return Object.entries(cart)
      .map(([key, quantity]) => {
        const [productId, size] = key.split('__');
        const product = products.find((p) => p.id === productId);
        if (!product) return null;
        const variant = product.variants.find((v) => v.size === size) || product.variants[0];
        return {
          key,
          productId: product.id,
          name: product.name,
          size: variant.size,
          price: variant.price,
          image: variant.image || product.image,
          quantity,
          product,
          variant,
        };
      })
      .filter(Boolean);
  }, [cart, products]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const cartTotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cartItems]
  );

  const wishlistProducts = useMemo(
    () => products.filter((p) => wishlist.includes(p.id)),
    [wishlist, products]
  );

  const categoryCounts = useMemo(() => {
    const counts = {};
    for (const p of products) {
      counts[p.category] = (counts[p.category] || 0) + 1;
    }
    return counts;
  }, [products]);

  const deferredSearchQuery = useDeferredValue(searchQuery);

  const filteredCatalog = useMemo(() => {
    const q = deferredSearchQuery.trim().toLowerCase();
    if (q) {
      const text = (v) => String(v || '').toLowerCase();
      return products.filter((p) => {
        const allNotes = [
          ...(p.notes?.top || []),
          ...(p.notes?.middle || []),
          ...(p.notes?.base || []),
        ]
          .join(' ')
          .toLowerCase();
        return (
          text(p.name).includes(q) ||
          text(p.scentFamily).includes(q) ||
          text(p.gender).includes(q) ||
          text(p.occasion).includes(q) ||
          text(p.line).includes(q) ||
          allNotes.includes(q)
        );
      });
    }
    if (activeCategory !== 'all') {
      return products.filter((p) => p.category === activeCategory);
    }
    return products;
  }, [deferredSearchQuery, activeCategory, showAllCatalog, products]);

  // Auto-scroll to results while typing so shoppers actually see them
  useEffect(() => {
    if (!searchQuery.trim()) return undefined;
    const timer = window.setTimeout(() => {
      const el = document.getElementById('koleksi');
      if (!el) return;
      const top = el.getBoundingClientRect().top;
      const headerOffset = 130;
      if (top > window.innerHeight * 0.6 || top < 0) {
        window.scrollTo({
          top: window.scrollY + top - headerOffset,
          behavior: 'smooth',
        });
      }
    }, 450);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  const activeCategoryName =
    CATEGORIES.find((c) => c.id === activeCategory)?.name || '';

  const singleCatalog = useMemo(
    () => filteredCatalog.filter((p) => p.category !== 'bundling'),
    [filteredCatalog]
  );

  const bundlingCatalog = useMemo(
    () => filteredCatalog.filter((p) => p.category === 'bundling'),
    [filteredCatalog]
  );

  const isFiltering = Boolean(deferredSearchQuery.trim()) || activeCategory !== 'all';
  const visibleBundlingCatalog = useMemo(
    () => (showAllCatalog || isFiltering ? bundlingCatalog : bundlingCatalog.slice(0, 4)),
    [bundlingCatalog, showAllCatalog, isFiltering]
  );
  const hiddenBundleCount = Math.max(0, bundlingCatalog.length - visibleBundlingCatalog.length);

  if (isAdminRoute) {
    return (
      <Suspense
        fallback={
          <div className="min-h-dvh flex items-center justify-center bg-[var(--color-surface-50)] text-sm font-semibold text-[var(--color-ink-700)]">
            Memuat Admin Panel SCENTPLUS...
          </div>
        }
      >
        <AdminPanel onExitAdmin={handleExitAdmin} />
      </Suspense>
    );
  }

  return (
    <div
      className={`min-h-dvh flex flex-col bg-white text-[var(--color-ink-950)] ${
        cartCount > 0 ? 'pb-24 lg:pb-0' : 'pb-20 lg:pb-0'
      }`}
    >
      <Header
        searchQuery={searchQuery}
        onSearchChange={(val) => {
          setSearchQuery(val);
          if (val.trim()) setActiveCategory('all');
        }}
        cartCount={cartCount}
        wishlistCount={wishlist.length}
        whatsappCsNumber={storeSettings?.whatsappCsNumber}
        onOpenCart={() => setCartOpen(true)}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenInfo={(topic) => setInfoTopic(topic)}
        onResetFilters={handleResetFilters}
        onSelectBcSeries={() => handleSelectCategory('bc-series')}
      />

      <main id="konten-utama" className="flex-1">
        {/* 1. Dynamic 50ml Spotlight Hero Carousel */}
        <HeroSection
          products={products}
          getCartQty={getCartQty}
          onAddFeatured={handleAddToCart}
          onDecreaseFeatured={handleDecreaseCart}
          onInspectProduct={handleInspectProduct}
          onOpenSampleClaim={openSampleClaimWhatsApp}
        />

        {/* 2. Animated Motion Categories Row */}
        <CategorySection
          categories={CATEGORIES}
          categoryCounts={categoryCounts}
          activeCategory={activeCategory}
          onSelectCategory={handleSelectCategory}
          onResetAll={() => {
            setActiveCategory('all');
            setShowAllCatalog(true);
            const el = document.getElementById('koleksi');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        {/* 3. Promo Cards Row (Gratis Vial 5ml & CS WA trust cards above catalog) */}
        <PromoCardsRow
          promos={promos}
          whatsappCsNumber={storeSettings?.whatsappCsNumber}
          onClaimPromo={handleClaimPromo}
          onOpenSampleClaim={openSampleClaimWhatsApp}
          onJumpToCatalog={() => {
            setShowAllCatalog(true);
            const el = document.getElementById('koleksi');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        {/* 4. Main Collection Catalog (5-column desktop grid matching video) */}
        <section id="koleksi" className="py-5 sm:py-7">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              title={
                searchQuery.trim()
                  ? `Hasil pencarian "${searchQuery.trim()}"`
                  : activeCategoryName
                  ? `Kategori: ${activeCategoryName}`
                  : 'Koleksi Parfum Scentplus'
              }
              actionLabel={
                searchQuery.trim() || activeCategory !== 'all'
                  ? 'Tampilkan Semua'
                  : showAllCatalog
                  ? 'Ringkas'
                  : 'Lihat Semua'
              }
              onAction={() => {
                if (searchQuery.trim() || activeCategory !== 'all') {
                  handleResetFilters();
                } else {
                  setShowAllCatalog((prev) => !prev);
                }
              }}
            />

            {filteredCatalog.length === 0 ? (
              <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-50)] py-12 px-6 text-center">
                <h3 className="text-base font-bold text-[var(--color-ink-950)]">
                  Varian parfum tidak ditemukan
                </h3>
                <p className="text-sm text-[var(--color-ink-600)] mt-1.5 max-w-md mx-auto">
                  Tidak ada aroma yang cocok dengan kata kunci &ldquo;{searchQuery}&rdquo;. Coba cari Dominant Wild, Staycation, Side Effect, atau BC Series.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-5 min-h-11 px-5 rounded-xl bg-[var(--color-ink-950)] text-white text-sm font-semibold hover:bg-[var(--color-accent-900)]"
                >
                  Tampilkan Semua Koleksi
                </button>
              </div>
            ) : (
              <div className="space-y-8 sm:space-y-10">
                {singleCatalog.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-4">
                    {singleCatalog.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        getCartQty={getCartQty}
                        isWishlisted={wishlist.includes(product.id)}
                        onAdd={handleAddToCart}
                        onDecrease={handleDecreaseCart}
                        onToggleWishlist={handleToggleWishlist}
                        onInspect={handleInspectProduct}
                      />
                    ))}
                  </div>
                )}

                {bundlingCatalog.length > 0 && (
                  <div id="paket-bundling">
                    {singleCatalog.length > 0 && (
                      <div className="flex items-baseline justify-between gap-3 mb-4 pt-2 border-t border-[var(--color-border-subtle)]">
                        <div>
                          <h3 className="text-base sm:text-lg font-extrabold tracking-tight text-[var(--color-ink-950)]">
                            Paket Bundling Hemat
                          </h3>
                          <p className="text-xs sm:text-sm text-[var(--color-ink-600)] mt-0.5">
                            Kombinasi 2–3 botol best seller dengan harga lebih hemat.
                          </p>
                        </div>
                        <span className="text-xs font-semibold text-[var(--color-ink-600)] shrink-0">
                          {bundlingCatalog.length} Paket
                        </span>
                      </div>
                    )}
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">
                      {visibleBundlingCatalog.map((product) => (
                        <ProductCard
                          key={product.id}
                          product={product}
                          getCartQty={getCartQty}
                          isWishlisted={wishlist.includes(product.id)}
                          onAdd={handleAddToCart}
                          onDecrease={handleDecreaseCart}
                          onToggleWishlist={handleToggleWishlist}
                          onInspect={handleInspectProduct}
                        />
                      ))}
                    </div>
                    {hiddenBundleCount > 0 && (
                      <div className="mt-5 flex justify-center">
                        <button
                          type="button"
                          onClick={() => setShowAllCatalog(true)}
                          className="inline-flex items-center gap-2 min-h-11 px-5 rounded-full border border-[var(--color-border-strong)] bg-white text-sm font-semibold text-[var(--color-ink-950)] hover:border-[var(--color-ink-950)] hover:bg-[var(--color-surface-50)] transition-colors"
                        >
                          <span>Lihat Semua {bundlingCatalog.length} Paket Bundling (+{hiddenBundleCount})</span>
                          <ArrowRightIcon className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* 5. Compact Mid Banner */}
        <MidEditorialBanner
          onJumpToBcSeries={() => handleSelectCategory('bc-series')}
        />

        {/* 6. Compact Interactive Scent Finder */}
        <ScentFinder
          products={products}
          onAdd={handleAddToCart}
          onInspect={handleInspectProduct}
        />

        {/* 7. Profil Brand & Jaminan Aman + FAQ On-Page */}
        <BrandTrustSection storeSettings={storeSettings} />
        <FaqSection
          storeSettings={storeSettings}
          onOpenSampleClaim={openSampleClaimWhatsApp}
        />

        {/* 8. Compact Marketplace & WACommerce Banner */}
        <MarketplaceBanner onOpenCart={() => setCartOpen(true)} />
      </main>

      <Footer
        onOpenInfo={(topic) => setInfoTopic(topic)}
        onSelectCategory={handleSelectCategory}
      />

      <ScentDetailModal
        product={inspected?.product}
        initialVariant={inspected?.variant}
        storeSettings={storeSettings}
        onClose={handleCloseInspect}
        onAdd={handleAddToCart}
        onNotify={showToast}
      />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cartItems={cartItems}
        storeSettings={storeSettings}
        promoApplied={promoApplied}
        onApplyPromo={() => setPromoApplied(true)}
        onRemovePromo={() => setPromoApplied(false)}
        onAdd={handleAddToCart}
        onDecrease={handleDecreaseCart}
        onRemove={handleRemoveCartItem}
      />

      <WishlistDrawer
        isOpen={wishlistOpen}
        onClose={() => setWishlistOpen(false)}
        wishlistProducts={wishlistProducts}
        onAddToCart={handleAddToCart}
        onToggleWishlist={handleToggleWishlist}
      />

      <InfoModal topic={infoTopic} onClose={() => setInfoTopic(null)} />

      {/* Mobile Sticky Floating Cart Bar (Android & iOS thumb-friendly) */}
      {cartCount > 0 && !cartOpen && !wishlistOpen && !inspected && !infoTopic && (
        <div
          className="fixed inset-x-4 z-40 lg:hidden"
          style={{ bottom: 'max(0.875rem, env(safe-area-inset-bottom))' }}
        >
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="w-full min-h-13 px-4 py-2.5 rounded-2xl bg-[var(--color-accent-900)] text-white shadow-[0_12px_28px_rgba(15,46,36,0.32)] flex items-center justify-between gap-3 active:scale-[0.99] transition-transform"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <BagIcon className="w-4 h-4" />
              </span>
              <div className="text-left min-w-0">
                <p className="text-xs font-bold leading-tight">
                  {cartCount} Botol di Keranjang
                </p>
                <p className="text-xs text-white/80 font-semibold tabular-nums truncate">
                  {formatRupiah(cartTotal)}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white text-[var(--color-ink-950)] text-xs font-bold shrink-0">
              <span>Checkout</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>
      )}

      {/* Mobile Floating Chat CS Pill (shown when cart is empty so it never collides with sticky cart bar) */}
      {cartCount === 0 && !cartOpen && !wishlistOpen && !inspected && !infoTopic && (
        <a
          href={`https://wa.me/${storeSettings?.whatsappCsNumber || STORE_CONFIG.whatsappCsNumber}?text=${encodeURIComponent(
            'Halo CS SCENTPLUS, saya ingin konsultasi pilihan aroma parfum.'
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat CS WhatsApp Scentplus"
          style={{ bottom: 'max(0.875rem, env(safe-area-inset-bottom))' }}
          className="fixed right-4 z-40 lg:hidden inline-flex items-center gap-2 min-h-12 px-4 rounded-full bg-[#15803D] text-white text-sm font-bold shadow-[0_10px_24px_rgba(21,128,61,0.34)] active:scale-[0.97] transition-transform"
        >
          <WhatsAppIcon className="w-5 h-5" />
          <span>Chat CS</span>
        </a>
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          style={{
            bottom: 'calc(4.75rem + max(0.875rem, env(safe-area-inset-bottom)))',
          }}
          className="fixed left-4 right-4 sm:left-auto sm:right-5 lg:!bottom-5 z-50 sm:max-w-sm px-4 py-3 rounded-xl bg-[var(--color-ink-950)] text-white text-sm font-medium shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
