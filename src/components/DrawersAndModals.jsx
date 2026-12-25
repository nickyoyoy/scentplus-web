import React, { useEffect, useState } from 'react';
import {
  CloseIcon,
  PlusIcon,
  MinusIcon,
  TrashIcon,
  HeartIcon,
  BagIcon,
  WhatsAppIcon,
  TikTokIcon,
  ClockIcon,
  CheckCircleIcon,
  ShareIcon,
} from './Icons';
import {
  STORE_CONFIG,
  formatRupiah,
  buildWhatsAppCheckoutUrl,
} from '../config/store';
import { recordCheckoutLead } from '../lib/storeRepository';
import { useEditorialPhoto } from '../lib/useEditorialPhoto';

function getDefaultMarketplaceLinks(storeSettings = STORE_CONFIG) {
  const list = storeSettings?.marketplaces || STORE_CONFIG.marketplaces || [];
  const shopee = list.find((m) => /shopee/i.test(m.name))?.url || 'https://s.shopee.co.id/AUw0MvQC3N';
  const tiktok =
    list.find((m) => /tiktok/i.test(m.name))?.url ||
    'https://vt.tiktok.com/ZSsb5F985/?page=Mall';
  return { shopee, tiktok };
}

function getProductMarketplaceLinks(product, storeSettings = STORE_CONFIG) {
  const fallback = getDefaultMarketplaceLinks(storeSettings);
  return {
    shopee: (product?.shopeeUrl || '').trim() || fallback.shopee,
    tiktok: (product?.tiktokUrl || '').trim() || fallback.tiktok,
  };
}

function ModalProductImage({ src, alt }) {
  const { isEditorial, onLoad } = useEditorialPhoto(src);
  return (
    <div
      className={`aspect-square rounded-2xl bg-[var(--color-surface-50)] overflow-hidden flex items-center justify-center ${
        isEditorial ? 'p-0' : 'p-5'
      }`}
    >
      <img
        src={src}
        alt={alt}
        width="240"
        height="240"
        onLoad={onLoad}
        className={`w-full h-full ${isEditorial ? 'object-cover' : 'object-contain'}`}
      />
    </div>
  );
}

function useEscapeToClose(isOpen, onClose) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);
}

export function ScentDetailModal({
  product,
  initialVariant,
  storeSettings = STORE_CONFIG,
  onClose,
  onAdd,
  onNotify,
}) {
  useEscapeToClose(Boolean(product), onClose);
  const [selectedVariant, setSelectedVariant] = useState(initialVariant || product?.variants[0]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedVariant(initialVariant || product.variants[product.variants.length - 1]);
      setCopied(false);
    }
  }, [product, initialVariant]);

  if (!product || !selectedVariant) return null;

  const shareUrl = `${window.location.origin}/produk/${encodeURIComponent(product.id)}`;
  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${product.name} — SCENTPLUS`,
          text: `Cek varian parfum ${product.name} (${selectedVariant.size}) dari SCENTPLUS Official:`,
          url: shareUrl,
        });
        return;
      }
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    onNotify?.(`Link ${product.name} berhasil disalin.`);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const waNumber = storeSettings.whatsappCsNumber || STORE_CONFIG.whatsappCsNumber;
  const quickWaUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    `Halo CS Scentplus, saya tertarik pesan ${product.name} (${selectedVariant.size}) - ${formatRupiah(
      selectedVariant.price
    )}. Apakah stok tersedia?`
  )}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="judul-detail-aroma"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-2xl bg-white border border-[var(--color-border-subtle)] p-5 sm:p-7 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <p className="text-xs font-semibold text-[var(--color-ink-600)]">
              {product.line} &middot; {product.gender}
            </p>
            <h2
              id="judul-detail-aroma"
              className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-[var(--color-ink-950)] mt-0.5"
            >
              {product.name}
            </h2>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleShare}
              aria-label={`Bagikan link ${product.name}`}
              className={`inline-flex items-center justify-center gap-1.5 min-h-11 px-3 rounded-xl border text-xs font-semibold transition-colors ${
                copied
                  ? 'border-[#15803D]/30 bg-[#EAF5F0] text-[#153E30]'
                  : 'border-[var(--color-border-subtle)] bg-white text-[var(--color-ink-800)] hover:border-[var(--color-ink-950)]'
              }`}
            >
              {copied ? (
                <>
                  <CheckCircleIcon className="w-4 h-4 text-[#15803D]" />
                  <span>Disalin</span>
                </>
              ) : (
                <>
                  <ShareIcon className="w-4 h-4" />
                  <span className="hidden sm:inline">Bagikan</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup detail parfum"
              className="w-11 h-11 rounded-xl flex items-center justify-center text-[var(--color-ink-700)] hover:bg-[var(--color-surface-100)]"
            >
              <CloseIcon className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-6">
          <div className="sm:col-span-5">
            <ModalProductImage
              src={selectedVariant.image || product.image}
              alt={`${product.name} ${selectedVariant.size}`}
            />
          </div>

          <div className="sm:col-span-7 flex flex-col justify-between space-y-4">
            <div>
              <p className="text-sm text-[var(--color-ink-700)] leading-relaxed">
                {product.description}
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-xl bg-[var(--color-surface-50)] border border-[var(--color-border-subtle)]">
                  <p className="text-[11px] font-semibold text-[var(--color-ink-600)] flex items-center gap-1">
                    <ClockIcon className="w-3.5 h-3.5 text-[var(--color-accent-900)]" />
                    <span>Ketahanan</span>
                  </p>
                  <p className="text-sm font-bold text-[var(--color-ink-950)] mt-0.5">
                    {product.longevity}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[var(--color-surface-50)] border border-[var(--color-border-subtle)]">
                  <p className="text-[11px] font-semibold text-[var(--color-ink-600)]">
                    Daya Sebar (Sillage)
                  </p>
                  <p className="text-sm font-bold text-[var(--color-ink-950)] mt-0.5">
                    {product.sillage}
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2 rounded-xl bg-[var(--color-surface-50)] border border-[var(--color-border-subtle)] p-4">
                <p className="text-xs font-bold text-[var(--color-ink-950)]">
                  Piramida Aroma (Notes)
                </p>
                <div className="text-xs space-y-1.5 text-[var(--color-ink-700)]">
                  <div>
                    <span className="font-bold text-[var(--color-ink-950)]">Top Notes: </span>
                    <span>{product.notes.top.join(', ')}</span>
                  </div>
                  <div>
                    <span className="font-bold text-[var(--color-ink-950)]">Middle Notes: </span>
                    <span>{product.notes.middle.join(', ')}</span>
                  </div>
                  <div>
                    <span className="font-bold text-[var(--color-ink-950)]">Base Notes: </span>
                    <span>{product.notes.base.join(', ')}</span>
                  </div>
                </div>
                <p className="text-[11px] text-[var(--color-ink-600)] pt-1.5 border-t border-[var(--color-border-subtle)]">
                  Cocok untuk: <strong className="text-[var(--color-ink-950)]">{product.occasion}</strong>
                </p>
              </div>

              <div className="mt-4">
                <p className="text-xs font-semibold text-[var(--color-ink-700)] mb-2">
                  Pilih ukuran botol:
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((variant) => {
                    const active = variant.size === selectedVariant.size;
                    return (
                      <button
                        key={variant.size}
                        type="button"
                        onClick={() => setSelectedVariant(variant)}
                        aria-pressed={active}
                        className={`min-h-10 px-3.5 rounded-xl text-xs font-semibold border transition-colors ${
                          active
                            ? 'bg-[var(--color-ink-950)] text-white border-[var(--color-ink-950)]'
                            : 'bg-white text-[var(--color-ink-700)] border-[var(--color-border-subtle)] hover:border-[var(--color-ink-950)]'
                        }`}
                      >
                        {variant.size} ({formatRupiah(variant.price)})
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-3 space-y-2.5">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onAdd(product, selectedVariant);
                    onClose();
                  }}
                  className="flex-1 min-h-11 px-4 rounded-xl bg-[var(--color-accent-900)] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[var(--color-accent-800)]"
                >
                  <PlusIcon className="w-4 h-4" />
                  <span>Tambah ({formatRupiah(selectedVariant.price)})</span>
                </button>
                <a
                  href={quickWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-11 px-4 rounded-xl bg-[#15803D] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#166534]"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>Tanya CS WA</span>
                </a>
              </div>
              {(() => {
                const links = getProductMarketplaceLinks(product, storeSettings);
                return (
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-medium text-center text-[#15803D] leading-snug">
                      Pesan via WhatsApp untuk harga paling hemat (harga di Shopee &amp; TikTok Shop dapat berbeda).
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <a
                        href={links.shopee}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-10 px-3 rounded-xl border border-[#EE4D2D]/30 bg-[#FFF5F2] text-[#C8371A] text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:bg-[#EE4D2D] hover:text-white transition-colors"
                      >
                        <BagIcon className="w-3.5 h-3.5" />
                        <span>Beli di Shopee</span>
                      </a>
                      <a
                        href={links.tiktok}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-10 px-3 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-50)] text-[var(--color-ink-950)] text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:bg-[var(--color-ink-950)] hover:text-white transition-colors"
                      >
                        <TikTokIcon className="w-3.5 h-3.5" />
                        <span>Beli di TikTok Shop</span>
                      </a>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  storeSettings = STORE_CONFIG,
  promoApplied,
  onApplyPromo,
  onRemovePromo,
  onAdd,
  onDecrease,
  onRemove,
}) {
  useEscapeToClose(isOpen, onClose);
  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');
  const [step, setStep] = useState('cart'); // cart | sent
  const [lastWaUrl, setLastWaUrl] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setStep('cart');
      setPromoError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const activePromoCode = (storeSettings.promoCode || '').trim().toUpperCase();
  const activeDiscountRate = Number(storeSettings.promoDiscountRate) || 0;
  const hasPromoFeature = Boolean(activePromoCode && activeDiscountRate > 0);
  const freeShippingThreshold = Number(storeSettings.freeShippingThreshold) || 0;

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = hasPromoFeature && promoApplied ? Math.round(subtotal * activeDiscountRate) : 0;
  const total = Math.max(0, subtotal - discount);
  const remainingForFreeShipping =
    freeShippingThreshold > 0 ? Math.max(0, freeShippingThreshold - total) : 0;

  const handlePromoSubmit = (e) => {
    e.preventDefault();
    if (!hasPromoFeature) return;
    const cleaned = promoInput.trim().toUpperCase();
    if (!cleaned) {
      setPromoError('Masukkan kode promo terlebih dahulu.');
      return;
    }
    if (cleaned === activePromoCode) {
      onApplyPromo();
      setPromoError('');
      setPromoInput('');
    } else {
      setPromoError(`Kode "${cleaned}" tidak valid. Gunakan ${activePromoCode}.`);
    }
  };

  const handleWhatsAppCheckout = () => {
    recordCheckoutLead({
      customerName: 'Pengunjung Website',
      phone: 'Via WhatsApp',
      address: 'Konfirmasi langsung dengan CS di WhatsApp',
      notes: '',
      cartItems,
      subtotal,
      discount,
      total,
      promoCode: hasPromoFeature && promoApplied ? activePromoCode : null,
    });
    const waUrl = buildWhatsAppCheckoutUrl({
      cartItems,
      subtotal,
      discount,
      promoApplied: hasPromoFeature && promoApplied,
      total,
      storeConfig: storeSettings,
    });
    setLastWaUrl(waUrl);
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    setStep('sent');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-labelledby="judul-keranjang"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-white h-dvh flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--color-border-subtle)]">
          <h2 id="judul-keranjang" className="text-lg font-bold text-[var(--color-ink-950)]">
            {step === 'sent' ? 'Dialihkan ke WhatsApp CS' : 'Keranjang Belanja'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup keranjang belanja"
            className="w-11 h-11 rounded-xl flex items-center justify-center text-[var(--color-ink-700)] hover:bg-[var(--color-surface-100)]"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {step === 'sent' ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-[var(--color-accent-100)] text-[var(--color-accent-900)] flex items-center justify-center mx-auto">
                <CheckCircleIcon className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-[var(--color-ink-950)]">
                Format Pesanan Siap Dikirim
              </h3>
              <p className="text-sm text-[var(--color-ink-700)] leading-relaxed">
                Tab WhatsApp CS Scentplus sudah dibuka dengan rincian pesanan Anda. Jika tab belum terbuka otomatis, klik tombol di bawah ini.
              </p>
              <a
                href={lastWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-12 rounded-xl bg-[#15803D] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#166534]"
              >
                <WhatsAppIcon className="w-5 h-5" />
                <span>Buka Chat WhatsApp CS</span>
              </a>
              <button
                type="button"
                onClick={onClose}
                className="w-full min-h-11 rounded-xl border border-[var(--color-border-subtle)] text-sm font-semibold text-[var(--color-ink-900)] hover:bg-[var(--color-surface-100)]"
              >
                Kembali ke Katalog
              </button>
            </div>
          ) : cartItems.length === 0 ? (
            <div className="py-14 text-center">
              <div className="w-14 h-14 rounded-full bg-[var(--color-surface-100)] text-[var(--color-ink-600)] flex items-center justify-center mx-auto mb-4">
                <BagIcon className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-[var(--color-ink-950)]">
                Keranjang Anda masih kosong
              </h3>
              <p className="text-sm text-[var(--color-ink-600)] mt-1.5 max-w-xs mx-auto">
                Pilih varian parfum dan ukuran botol dari koleksi Scentplus untuk mulai berbelanja.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 min-h-11 px-6 rounded-xl bg-[var(--color-ink-950)] text-white text-sm font-semibold hover:bg-[var(--color-accent-900)]"
              >
                Lihat Koleksi Parfum
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {freeShippingThreshold > 0 && (
                <div className="p-3.5 rounded-xl bg-[var(--color-accent-50)] border border-[var(--color-accent-100)]">
                  <p className="text-xs font-semibold text-[var(--color-accent-950)]">
                    {remainingForFreeShipping === 0
                      ? 'Selamat, pesanan Anda memenuhi syarat Gratis Ongkir.'
                      : `Tambah ${formatRupiah(remainingForFreeShipping)} lagi untuk promo Gratis Ongkir.`}
                  </p>
                  <div className="mt-2 h-2 rounded-full bg-white overflow-hidden">
                    <div
                      className="h-full bg-[var(--color-accent-900)] transition-all"
                      style={{
                        width: `${Math.min(100, (total / freeShippingThreshold) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              <ul className="divide-y divide-[var(--color-surface-100)]">
                {cartItems.map((item) => (
                  <li key={item.key} className="py-3.5 flex gap-3 items-center">
                    <div className="w-16 h-16 rounded-xl bg-[var(--color-surface-50)] p-1.5 shrink-0 flex items-center justify-center">
                      <img
                        src={item.image}
                        alt={`${item.name} ${item.size}`}
                        width="56"
                        height="56"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-[var(--color-ink-950)] truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-[var(--color-ink-600)]">
                        {item.size} &middot; {formatRupiah(item.price)}
                      </p>
                      <div className="mt-2 flex items-center gap-2">
                        <div className="inline-flex items-center rounded-lg border border-[var(--color-border-subtle)]">
                          <button
                            type="button"
                            onClick={() => onDecrease(item.productId, item.size)}
                            aria-label={`Kurangi ${item.name} ${item.size}`}
                            className="w-9 h-9 flex items-center justify-center hover:bg-[var(--color-surface-100)]"
                          >
                            <MinusIcon className="w-3.5 h-3.5" />
                          </button>
                          <span className="min-w-7 text-center text-xs font-bold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onAdd(item.product, item.variant)}
                            aria-label={`Tambah ${item.name} ${item.size}`}
                            className="w-9 h-9 flex items-center justify-center hover:bg-[var(--color-surface-100)]"
                          >
                            <PlusIcon className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemove(item.key)}
                          aria-label={`Hapus ${item.name} ${item.size}`}
                          className="w-9 h-9 rounded-lg flex items-center justify-center text-[var(--color-ink-600)] hover:text-[#C53030] hover:bg-[#FBEFEF]"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <p className="text-sm font-bold text-[var(--color-ink-950)] shrink-0 tabular-nums">
                      {formatRupiah(item.price * item.quantity)}
                    </p>
                  </li>
                ))}
              </ul>

              {hasPromoFeature && (
                <div className="pt-3 border-t border-[var(--color-surface-100)]">
                  {promoApplied ? (
                    <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--color-accent-50)] text-xs">
                      <span className="font-bold text-[var(--color-accent-950)]">
                        Kode {activePromoCode} aktif (Diskon {Math.round(activeDiscountRate * 100)}%)
                      </span>
                      <button
                        type="button"
                        onClick={onRemovePromo}
                        className="font-semibold text-[#C53030] underline hover:no-underline min-h-9 px-2"
                      >
                        Hapus
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handlePromoSubmit} className="space-y-1.5">
                      <label htmlFor="kode-promo-scent" className="block text-xs font-semibold text-[var(--color-ink-700)]">
                        Kode promo ({activePromoCode})
                      </label>
                      <div className="flex gap-2">
                        <input
                          id="kode-promo-scent"
                          type="text"
                          value={promoInput}
                          onChange={(e) => setPromoInput(e.target.value)}
                          placeholder={`Masukkan ${activePromoCode}`}
                          className="flex-1 h-11 px-3.5 rounded-xl border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink-950)]"
                        />
                        <button
                          type="submit"
                          className="min-h-11 px-4 rounded-xl bg-[var(--color-ink-950)] text-white text-sm font-semibold hover:bg-[var(--color-accent-900)]"
                        >
                          Pakai
                        </button>
                      </div>
                      {promoError && (
                        <p role="alert" className="text-xs font-semibold text-[#C53030]">
                          {promoError}
                        </p>
                      )}
                    </form>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {cartItems.length > 0 && step !== 'sent' && (
          <div className="border-t border-[var(--color-border-subtle)] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] bg-white space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[var(--color-ink-700)]">
                <span>Subtotal</span>
                <span>{formatRupiah(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[var(--color-accent-900)] font-semibold">
                  <span>Diskon ({activePromoCode})</span>
                  <span>-{formatRupiah(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-extrabold text-[var(--color-ink-950)] pt-2 border-t border-[var(--color-surface-100)]">
                <span>Estimasi Total</span>
                <span>{formatRupiah(total)}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleWhatsAppCheckout}
              className="w-full min-h-12 rounded-xl bg-[#15803D] text-white text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-[#166534] transition-colors"
            >
              <WhatsAppIcon className="w-5 h-5" />
              <span>Checkout via CS WhatsApp</span>
            </button>
            <p className="text-[11px] font-medium text-center text-[#15803D] leading-snug px-1">
              Pesan via WhatsApp untuk harga paling hemat (harga di Shopee &amp; TikTok Shop dapat berbeda).
            </p>

            {(() => {
              const uniqueProducts = [];
              const seenIds = new Set();
              for (const item of cartItems) {
                if (!seenIds.has(item.productId) && item.product) {
                  seenIds.add(item.productId);
                  uniqueProducts.push(item.product);
                }
              }
              const singleProduct = uniqueProducts.length === 1 ? uniqueProducts[0] : null;
              const links = singleProduct
                ? getProductMarketplaceLinks(singleProduct, storeSettings)
                : getDefaultMarketplaceLinks(storeSettings);

              return (
                <div className="pt-1 space-y-2">
                  <p className="text-[11px] font-medium text-center text-[var(--color-ink-600)]">
                    {singleProduct
                      ? `Atau checkout ${singleProduct.name} via Marketplace`
                      : 'Atau belanja di Toko Resmi Marketplace'}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href={links.shopee}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-10 px-3 rounded-xl border border-[#EE4D2D]/30 bg-[#FFF5F2] text-[#C8371A] text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:bg-[#EE4D2D] hover:text-white transition-colors"
                    >
                      <BagIcon className="w-3.5 h-3.5" />
                      <span>Shopee</span>
                    </a>
                    <a
                      href={links.tiktok}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-10 px-3 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-50)] text-[var(--color-ink-950)] text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:bg-[var(--color-ink-950)] hover:text-white transition-colors"
                    >
                      <TikTokIcon className="w-3.5 h-3.5" />
                      <span>TikTok Shop</span>
                    </a>
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </div>
    </div>
  );
}

export function WishlistDrawer({
  isOpen,
  onClose,
  wishlistProducts,
  onAddToCart,
  onToggleWishlist,
}) {
  useEscapeToClose(isOpen, onClose);
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-labelledby="judul-favorit"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-white h-dvh flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--color-border-subtle)]">
          <h2 id="judul-favorit" className="text-lg font-bold text-[var(--color-ink-950)]">
            Parfum Favorit
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup daftar favorit"
            className="w-11 h-11 rounded-xl flex items-center justify-center text-[var(--color-ink-700)] hover:bg-[var(--color-surface-100)]"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {wishlistProducts.length === 0 ? (
            <div className="py-14 text-center">
              <div className="w-14 h-14 rounded-full bg-[var(--color-surface-100)] text-[var(--color-ink-600)] flex items-center justify-center mx-auto mb-4">
                <HeartIcon className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-[var(--color-ink-950)]">
                Belum ada aroma favorit
              </h3>
              <p className="text-sm text-[var(--color-ink-600)] mt-1.5 max-w-xs mx-auto">
                Simpan varian parfum incaran Anda agar mudah dibandingkan sebelum checkout.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 min-h-11 px-6 rounded-xl bg-[var(--color-ink-950)] text-white text-sm font-semibold hover:bg-[var(--color-accent-900)]"
              >
                Lihat Koleksi
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--color-surface-100)]">
              {wishlistProducts.map((product) => {
                const defaultVariant = product.variants[product.variants.length - 1];
                return (
                  <li key={product.id} className="py-3.5 flex items-center gap-3">
                    <div className="w-16 h-16 rounded-xl bg-[var(--color-surface-50)] p-1.5 shrink-0 flex items-center justify-center">
                      <img
                        src={defaultVariant.image || product.image}
                        alt={product.name}
                        width="56"
                        height="56"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-[var(--color-ink-950)] truncate">
                        {product.name}
                      </p>
                      <p className="text-xs text-[var(--color-ink-600)] mt-0.5">
                        {defaultVariant.size} &middot; {formatRupiah(defaultVariant.price)}
                      </p>
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onAddToCart(product, defaultVariant)}
                          className="min-h-9 px-3 rounded-lg bg-[var(--color-accent-900)] text-white text-xs font-semibold hover:bg-[var(--color-accent-800)]"
                        >
                          Tambah ke Keranjang
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleWishlist(product.id)}
                          className="min-h-9 px-2.5 rounded-lg text-xs font-semibold text-[#C53030] hover:bg-[#FBEFEF]"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

const INFO_CONTENT = {
  tentang: {
    title: 'Tentang SCENTPLUS',
    body: [
      'Scentplus adalah human conscious fragrance brand asal Indonesia yang menghadirkan koleksi Extrait de Parfum dengan karakter aroma kuat, modern, dan dirancang untuk ketahanan 8 hingga 12 jam.',
      'Setiap varian mulai dari Staycation, Dominant Wild, Side Effect Wild, 925 Signature, hingga BC Series diracik untuk menemani aktivitas harian maupun momen spesial Anda.',
      'Ikuti akun media sosial resmi kami di Instagram @scentplusofficial dan TikTok @scentplus untuk informasi peluncuran varian terbaru dan penawaran eksklusif.',
    ],
  },
  faq: {
    title: 'FAQ & Garansi Pengiriman',
    items: [
      {
        q: 'Bagaimana cara memesan lewat WACommerce?',
        a: 'Pilih varian dan ukuran botol ke keranjang, lalu klik Checkout via CS WhatsApp. Sistem akan menyiapkan pesan pesanan lengkap sehingga Anda cukup menekan kirim di WhatsApp.',
      },
      {
        q: 'Bagaimana jika botol parfum pecah atau bocor saat diterima?',
        a: 'Rekam video unboxing sejak paket belum dibuka dan kirimkan ke CS WhatsApp maksimal 24 jam setelah paket diterima. Kami akan mengirimkan pengganti tanpa biaya tambahan.',
      },
      {
        q: 'Berapa lama ketahanan aroma Extrait de Parfum Scentplus?',
        a: 'Rata-rata bertahan 8 hingga 12 jam di kulit dan dapat bertahan lebih lama pada serat pakaian tergantung aktivitas.',
      },
    ],
  },
  bantuan: {
    title: 'Bantuan CS WACommerce & Media Resmi',
    body: [
      `Jam layanan CS Scentplus: ${STORE_CONFIG.csHours}.`,
      `WhatsApp Resmi: ${STORE_CONFIG.whatsappCsDisplay}`,
      `Email: ${STORE_CONFIG.email}`,
      `Instagram: @scentplusofficial`,
      `TikTok: @scentplus`,
      `Alamat Kantor: ${STORE_CONFIG.address}`,
      `Operasional: ${STORE_CONFIG.location}`,
    ],
  },
  privasi: {
    title: 'Kebijakan Privasi (Privacy Policy)',
    body: [
      'SCENTPLUS menghargai dan melindungi privasi setiap pengunjung di scentplusofficial.com. Website ini bersifat aman dan ramah untuk semua kalangan usia (termasuk anak-anak) karena hanya menampilkan katalog parfum resmi tanpa konten dewasa maupun iklan pihak ketiga.',
      '1. Data yang Kami Kumpulkan: Saat Anda mengisi formulir Checkout via WhatsApp, kami mencatat nama, nomor WhatsApp, alamat pengiriman, serta rincian pesanan agar tim CS resmi SCENTPLUS dapat memproses pengiriman dan memberikan layanan purnajual.',
      '2. Penyimpanan Lokal (LocalStorage): Daftar Parfum Favorit dan cache katalog disimpan secara lokal di browser Anda agar pengalaman belanja lebih cepat dan tidak hilang saat halaman dimuat ulang.',
      '3. Analitik Favorit Anonim: Saat Anda menekan tombol Favorit, sistem hanya mencatat ID & nama produk secara anonim untuk mengetahui varian parfum yang paling diminati, tanpa menyimpan identitas pribadi Anda.',
      '4. Kerahasiaan & Keamanan Data: SCENTPLUS tidak pernah menjual, menyewakan, atau membagikan data pelanggan kepada pihak ketiga di luar kebutuhan pengiriman pesanan.',
      `5. Hak Penghapusan Data: Jika Anda ingin memperbarui atau menghapus riwayat data pesanan Anda, silakan hubungi kami melalui email ${STORE_CONFIG.email} atau WhatsApp resmi ${STORE_CONFIG.whatsappCsDisplay}.`,
    ],
  },
};

export function InfoModal({ topic, onClose }) {
  useEscapeToClose(Boolean(topic), onClose);
  if (!topic || !INFO_CONTENT[topic]) return null;
  const content = INFO_CONTENT[topic];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-labelledby="judul-info-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg max-h-[85dvh] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h2 id="judul-info-modal" className="text-lg font-bold text-[var(--color-ink-950)]">
            {content.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup informasi"
            className="w-11 h-11 rounded-xl flex items-center justify-center text-[var(--color-ink-700)] hover:bg-[var(--color-surface-100)]"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 text-sm text-[var(--color-ink-700)] leading-relaxed">
          {content.body && content.body.map((p, idx) => <p key={idx}>{p}</p>)}
          {content.items && (
            <dl className="space-y-4">
              {content.items.map((item, idx) => (
                <div key={idx} className="pb-3 border-b border-[var(--color-surface-100)] last:border-b-0">
                  <dt className="font-bold text-[var(--color-ink-950)]">{item.q}</dt>
                  <dd className="mt-1">{item.a}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 px-5 rounded-xl bg-[var(--color-ink-950)] text-white text-sm font-semibold hover:bg-[var(--color-accent-900)]"
          >
            Mengerti
          </button>
        </div>
      </div>
    </div>
  );
}
