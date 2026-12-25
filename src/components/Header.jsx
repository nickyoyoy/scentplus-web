import React, { useState, useEffect } from 'react';
import {
  SearchIcon,
  HeartIcon,
  BagIcon,
  MenuIcon,
  CloseIcon,
  WhatsAppIcon,
  InstagramIcon,
  TikTokIcon,
} from './Icons';
import { STORE_CONFIG } from '../config/store';

export default function Header({
  searchQuery,
  onSearchChange,
  cartCount,
  wishlistCount,
  whatsappCsNumber,
  onOpenCart,
  onOpenWishlist,
  onOpenInfo,
  onResetFilters,
  onSelectBcSeries,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const directCsUrl = `https://wa.me/${whatsappCsNumber || STORE_CONFIG.whatsappCsNumber}?text=${encodeURIComponent(
    'Halo CS Scentplus, saya ingin konsultasi pilihan aroma parfum.'
  )}`;

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[var(--color-border-subtle)]">
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-[var(--color-ink-950)] focus:text-white focus:px-4 focus:py-2 focus:rounded-lg focus:text-sm focus:font-semibold"
      >
        Langsung ke konten utama
      </a>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Row: Search, Centered Wordmark, Actions */}
        <div className="grid grid-cols-[auto_1fr_auto] lg:flex lg:justify-between items-center gap-2 sm:gap-3 h-16 md:h-[72px]">
          {/* Mobile Menu Trigger (Labeled) */}
          <div className="flex items-center lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="navigasi-mobile"
              aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
              className="inline-flex items-center justify-center gap-1.5 min-w-11 min-h-11 px-2.5 min-[400px]:px-3 rounded-xl border border-[var(--color-border-subtle)] text-sm font-semibold text-[var(--color-ink-950)] hover:bg-[var(--color-surface-100)] transition-colors"
            >
              {mobileMenuOpen ? <CloseIcon className="w-4 h-4" /> : <MenuIcon className="w-4 h-4" />}
              <span className="hidden min-[400px]:inline">Menu</span>
            </button>
          </div>

          {/* Desktop Search */}
          <div className="hidden lg:block w-72 xl:w-80">
            <label htmlFor="cari-parfum-desktop" className="sr-only">
              Cari parfum atau notes aroma
            </label>
            <div className="relative flex items-center">
              <SearchIcon className="w-4 h-4 text-[var(--color-ink-600)] absolute left-3.5 pointer-events-none" />
              <input
                id="cari-parfum-desktop"
                type="search"
                autoComplete="off"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Cari Dominant Wild, Staycation, BC..."
                className="w-full h-11 pl-10 pr-9 rounded-full bg-[var(--color-surface-50)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink-950)] placeholder:text-[var(--color-ink-600)] focus:bg-white focus:border-[var(--color-ink-950)] transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Hapus pencarian"
                  className="absolute right-1.5 w-8 h-8 flex items-center justify-center rounded-full text-[var(--color-ink-600)] hover:bg-[var(--color-surface-100)] hover:text-[var(--color-ink-950)]"
                >
                  <CloseIcon className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Centered Brand Wordmark with Official Emblem */}
          <a
            href="#beranda"
            onClick={() => {
              onResetFilters();
              setMobileMenuOpen(false);
            }}
            className="justify-self-center min-w-0 inline-flex items-center gap-1.5 sm:gap-2.5 whitespace-nowrap font-[family-name:var(--font-display)] text-xl sm:text-[26px] font-extrabold tracking-tight text-[var(--color-ink-950)] hover:text-[var(--color-accent-900)] transition-colors group"
          >
            <img
              src="/images/scentplus-logo-dark.png"
              alt="Logo Emblem Scentplus"
              width="32"
              height="32"
              className="w-6 h-6 sm:w-8 sm:h-8 shrink-0 object-contain transition-transform duration-300 group-hover:scale-110"
            />
            <span>SCENTPLUS</span>
          </a>

          {/* Right Utility Actions */}
          <div className="flex items-center gap-0.5 sm:gap-2.5">
            <button
              type="button"
              onClick={onOpenWishlist}
              aria-label={`Favorit, ${wishlistCount} parfum tersimpan`}
              className="relative inline-flex items-center justify-center gap-1.5 min-w-11 min-h-11 px-2.5 sm:px-3 rounded-xl text-sm font-medium text-[var(--color-ink-900)] hover:bg-[var(--color-surface-100)] transition-colors"
            >
              <HeartIcon className="w-5 h-5" />
              <span className="hidden sm:inline">Favorit</span>
              {wishlistCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-[var(--color-ink-950)] text-white text-xs font-bold">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Keranjang belanja, ${cartCount} botol`}
              className="relative inline-flex items-center justify-center gap-1.5 min-w-11 min-h-11 px-2.5 sm:px-3 rounded-xl text-sm font-medium text-[var(--color-ink-900)] hover:bg-[var(--color-surface-100)] transition-colors"
            >
              <BagIcon className="w-5 h-5" />
              <span className="hidden sm:inline">Keranjang</span>
              {cartCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-[var(--color-accent-900)] text-white text-xs font-bold">
                  {cartCount}
                </span>
              )}
            </button>

            <a
              href={directCsUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Konsultasi langsung ke CS WhatsApp Scentplus"
              className="hidden md:inline-flex items-center gap-1.5 min-h-11 px-3.5 rounded-xl border border-[var(--color-border-subtle)] bg-white text-sm font-semibold text-[var(--color-ink-950)] hover:border-[var(--color-ink-950)] hover:bg-[var(--color-surface-50)] transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4 text-[#15803D]" />
              <span>Chat CS</span>
            </a>
          </div>
        </div>

        {/* Mobile Search Row */}
        <div className="pb-3 lg:hidden">
          <label htmlFor="cari-parfum-mobile" className="sr-only">
            Cari parfum atau aroma
          </label>
          <div className="relative flex items-center">
            <SearchIcon className="w-4 h-4 text-[var(--color-ink-600)] absolute left-3.5 pointer-events-none" />
            <input
              id="cari-parfum-mobile"
              type="search"
              enterKeyHint="search"
              autoComplete="off"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari parfum atau aroma..."
              className="w-full h-11 pl-10 pr-10 rounded-full bg-[var(--color-surface-50)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink-950)] placeholder:text-[var(--color-ink-600)] focus:bg-white focus:border-[var(--color-ink-950)]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Hapus pencarian"
                className="absolute right-1.5 w-9 h-9 flex items-center justify-center rounded-full text-[var(--color-ink-600)] hover:bg-[var(--color-surface-100)]"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Desktop Sub-Nav (mirroring clean reference style) */}
        <nav
          aria-label="Navigasi utama"
          className="hidden lg:flex items-center justify-between h-11 border-t border-[var(--color-surface-100)] text-sm"
        >
          <ul className="flex items-center gap-6 font-medium text-[var(--color-ink-700)]">
            <li>
              <a href="#koleksi" className="py-2 hover:text-[var(--color-ink-950)] transition-colors">
                Koleksi
              </a>
            </li>
            <li>
              <a href="#kategori" className="py-2 hover:text-[var(--color-ink-950)] transition-colors">
                Kategori
              </a>
            </li>
            <li>
              <a href="#promo" className="py-2 hover:text-[var(--color-ink-950)] transition-colors">
                Promo
              </a>
            </li>
            <li>
              <a href="#scent-finder" className="py-2 hover:text-[var(--color-ink-950)] transition-colors">
                Scent Finder
              </a>
            </li>
            <li>
              <button
                type="button"
                onClick={onSelectBcSeries}
                className="py-2 hover:text-[var(--color-ink-950)] transition-colors"
              >
                BC Series
              </button>
            </li>
          </ul>

          <ul className="flex items-center gap-6 font-medium text-[var(--color-ink-600)]">
            <li>
              <button
                type="button"
                onClick={() => onOpenInfo('tentang')}
                className="py-2 hover:text-[var(--color-ink-950)] transition-colors"
              >
                Tentang Kami
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onOpenInfo('faq')}
                className="py-2 hover:text-[var(--color-ink-950)] transition-colors"
              >
                FAQ &amp; Garansi
              </button>
            </li>
            <li className="flex items-center gap-3 pl-3 border-l border-[var(--color-border-subtle)]">
              <a
                href="https://www.instagram.com/scentplusofficial/"
                target="_blank"
                rel="noopener noreferrer"
                title="Instagram @scentplusofficial"
                className="text-[var(--color-ink-600)] hover:text-pink-600 transition-colors"
              >
                <InstagramIcon className="w-4 h-4" />
                <span className="sr-only">Instagram @scentplusofficial</span>
              </a>
              <a
                href="https://www.tiktok.com/@scentplus"
                target="_blank"
                rel="noopener noreferrer"
                title="TikTok @scentplus"
                className="text-[var(--color-ink-600)] hover:text-[var(--color-ink-950)] transition-colors"
              >
                <TikTokIcon className="w-4 h-4" />
                <span className="sr-only">TikTok @scentplus</span>
              </a>
            </li>
          </ul>
        </nav>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          id="navigasi-mobile"
          aria-label="Navigasi seluler"
          className="lg:hidden border-t border-[var(--color-border-subtle)] bg-white px-4 py-4 shadow-lg"
        >
          <ul className="flex flex-col gap-1">
            <li>
              <a
                href="#koleksi"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center min-h-11 px-3 rounded-xl text-sm font-semibold text-[var(--color-ink-900)] hover:bg-[var(--color-surface-50)]"
              >
                Koleksi Parfum
              </a>
            </li>
            <li>
              <a
                href="#kategori"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center min-h-11 px-3 rounded-xl text-sm font-semibold text-[var(--color-ink-900)] hover:bg-[var(--color-surface-50)]"
              >
                Kategori Aroma
              </a>
            </li>
            <li>
              <a
                href="#scent-finder"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center min-h-11 px-3 rounded-xl text-sm font-semibold text-[var(--color-ink-900)] hover:bg-[var(--color-surface-50)]"
              >
                Scent Finder
              </a>
            </li>
            <li>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSelectBcSeries();
                }}
                className="w-full text-left flex items-center min-h-11 px-3 rounded-xl text-sm font-semibold text-[var(--color-ink-900)] hover:bg-[var(--color-surface-50)]"
              >
                BC Series 50ml
              </button>
            </li>
            <li className="border-t border-[var(--color-surface-100)] my-1.5 pt-1.5">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenInfo('tentang');
                }}
                className="w-full text-left flex items-center min-h-11 px-3 rounded-xl text-sm font-medium text-[var(--color-ink-700)] hover:bg-[var(--color-surface-100)]"
              >
                Tentang Scentplus
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenInfo('faq');
                }}
                className="w-full text-left flex items-center min-h-11 px-3 rounded-xl text-sm font-medium text-[var(--color-ink-700)] hover:bg-[var(--color-surface-100)]"
              >
                FAQ &amp; Garansi Pecah
              </button>
            </li>
            <li>
              <a
                href={directCsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 flex items-center justify-center gap-2 min-h-11 px-4 rounded-xl bg-[#15803D] text-white text-sm font-semibold"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>Konsultasi via WhatsApp CS</span>
              </a>
            </li>
            <li className="mt-2 pt-2 border-t border-[var(--color-surface-100)] flex items-center justify-around gap-2 text-xs font-semibold text-[var(--color-ink-800)]">
              <a
                href="https://www.instagram.com/scentplusofficial/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 py-1.5 px-3 rounded-lg hover:bg-[var(--color-surface-100)] text-[var(--color-ink-700)] hover:text-pink-600 transition-colors"
              >
                <InstagramIcon className="w-4 h-4 text-pink-600" />
                <span>@scentplusofficial</span>
              </a>
              <span className="text-[var(--color-border-subtle)]">&bull;</span>
              <a
                href="https://www.tiktok.com/@scentplus"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 py-1.5 px-3 rounded-lg hover:bg-[var(--color-surface-100)] text-[var(--color-ink-700)] hover:text-[var(--color-ink-950)] transition-colors"
              >
                <TikTokIcon className="w-4 h-4 text-[var(--color-ink-950)]" />
                <span>@scentplus</span>
              </a>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
