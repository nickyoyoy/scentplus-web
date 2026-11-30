import React, { useState, useMemo } from 'react';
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
  ScentDetailModal,
  CartDrawer,
  WishlistDrawer,
  InfoModal,
} from './components/DrawersAndModals';
import Footer from './components/Footer';
import { ArrowRightIcon } from './components/Icons';
import { CATEGORIES, PRODUCTS } from './data/catalog';
import { STORE_CONFIG } from './config/store';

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
  const [cart, setCart] = useState({ 'staycation__50ml': 1 });
  const [wishlist, setWishlist] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [showAllCatalog, setShowAllCatalog] = useState(false);

  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [infoTopic, setInfoTopic] = useState(null);
  const [inspected, setInspected] = useState(null);
  const [promoApplied, setPromoApplied] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = (message) => {
    setToast(message);
    window.clearTimeout(window.__scentplusToastTimer);
    window.__scentplusToastTimer = window.setTimeout(() => setToast(''), 2800);
  };

  const getCartQty = (productId, size) => cart[`${productId}__${size}`] || 0;

  const handleAddToCart = (product, variant) => {
    const key = `${product.id}__${variant.size}`;
    setCart((prev) => ({
      ...prev,
      [key]: (prev[key] || 0) + 1,
    }));
    showToast(`${product.name} (${variant.size}) masuk ke keranjang.`);
  };

  const handleDecreaseCart = (productId, size) => {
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
  };

  const handleRemoveCartItem = (key) => {
    setCart((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleToggleWishlist = (productId) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      const item = PRODUCTS.find((p) => p.id === productId);
      if (item) {
        showToast(
          exists
            ? `${item.name} dihapus dari favorit.`
            : `${item.name} disimpan ke favorit.`
        );
      }
      return next;
    });
  };

  const handleSelectCategory = (categoryId) => {
    setActiveCategory((prev) => (prev === categoryId ? 'all' : categoryId));
    setSearchQuery('');
    const el = document.getElementById('koleksi');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleResetFilters = () => {
    setActiveCategory('all');
    setSearchQuery('');
    setShowAllCatalog(false);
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
        const product = PRODUCTS.find((p) => p.id === productId);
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
  }, [cart]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const wishlistProducts = useMemo(
    () => PRODUCTS.filter((p) => wishlist.includes(p.id)),
    [wishlist]
  );

  const categoryCounts = useMemo(() => {
    const counts = {};
    for (const p of PRODUCTS) {
      counts[p.category] = (counts[p.category] || 0) + 1;
    }
    return counts;
  }, []);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      return PRODUCTS.filter((p) => {
        const allNotes = [...p.notes.top, ...p.notes.middle, ...p.notes.base]
          .join(' ')
          .toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.scentFamily.toLowerCase().includes(q) ||
          p.gender.toLowerCase().includes(q) ||
          p.occasion.toLowerCase().includes(q) ||
          allNotes.includes(q)
        );
      });
    }
    if (activeCategory !== 'all') {
      return PRODUCTS.filter((p) => p.category === activeCategory);
    }
    return PRODUCTS;
  }, [searchQuery, activeCategory, showAllCatalog]);

  const activeCategoryName =
    CATEGORIES.find((c) => c.id === activeCategory)?.name || '';

  return (
    <div className="min-h-screen flex flex-col bg-white text-[var(--color-ink-950)]">
      <Header
        searchQuery={searchQuery}
        onSearchChange={(val) => {
          setSearchQuery(val);
          if (val.trim()) setActiveCategory('all');
        }}
        cartCount={cartCount}
        wishlistCount={wishlist.length}
        onOpenCart={() => setCartOpen(true)}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenInfo={(topic) => setInfoTopic(topic)}
        onResetFilters={handleResetFilters}
        onSelectBcSeries={() => handleSelectCategory('bc-series')}
      />

      <main id="konten-utama" className="flex-1">
        {/* 1. Dynamic 50ml Spotlight Hero Carousel */}
        <HeroSection
          products={PRODUCTS}
          getCartQty={getCartQty}
          onAddFeatured={handleAddToCart}
          onDecreaseFeatured={handleDecreaseCart}
          onInspectProduct={(product, variant) =>
            setInspected({
              product,
              variant: variant || product.variants[product.variants.length - 1],
            })
          }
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

        {/* 3. Main Collection Catalog (5-column desktop grid matching video) */}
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
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {filteredCatalog.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    getCartQty={getCartQty}
                    isWishlisted={wishlist.includes(product.id)}
                    onAdd={handleAddToCart}
                    onDecrease={handleDecreaseCart}
                    onToggleWishlist={handleToggleWishlist}
                    onInspect={(p, v) => setInspected({ product: p, variant: v })}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 4. Compact Mid Banner */}
        <MidEditorialBanner
          onJumpToBcSeries={() => handleSelectCategory('bc-series')}
        />

        {/* 5. Compact 3 Split-Color Promo Cards (full-size 50ml bottles only) */}
        <PromoCardsRow
          onClaimPromo={handleClaimPromo}
          onJumpToCatalog={() => {
            setShowAllCatalog(true);
            const el = document.getElementById('koleksi');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        {/* 6. Compact Interactive Scent Finder */}
        <ScentFinder
          onAdd={handleAddToCart}
          onInspect={(p, v) => setInspected({ product: p, variant: v })}
        />

        {/* 7. Compact Marketplace & WACommerce Banner */}
        <MarketplaceBanner onOpenCart={() => setCartOpen(true)} />
      </main>

      <Footer
        onOpenInfo={(topic) => setInfoTopic(topic)}
        onSelectCategory={handleSelectCategory}
      />

      <ScentDetailModal
        product={inspected?.product}
        initialVariant={inspected?.variant}
        onClose={() => setInspected(null)}
        onAdd={handleAddToCart}
      />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cartItems={cartItems}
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
