import React, { useState, memo } from 'react';
import { HeartIcon, PlusIcon, MinusIcon } from './Icons';
import { formatRupiah } from '../config/store';
import { useEditorialPhoto } from '../lib/useEditorialPhoto';

function ProductCard({
  product,
  getCartQty,
  isWishlisted,
  onAdd,
  onDecrease,
  onToggleWishlist,
  onInspect,
}) {
  const [selectedIndex, setSelectedIndex] = useState(
    product.category === 'bundling' ? 0 : product.variants.length - 1
  );
  const [showAllVariants, setShowAllVariants] = useState(false);
  const safeIndex = Math.min(selectedIndex, Math.max(0, product.variants.length - 1));
  const activeVariant = product.variants[safeIndex] || product.variants[0];
  const activeImage = activeVariant.image || product.image;
  const { isEditorial: isEditorialPhoto, onLoad: onImageLoad } = useEditorialPhoto(activeImage);
  const isSoldOut = product.stockStatus === 'soldout';
  const isPreOrder = product.stockStatus === 'preorder';
  const isBundle = product.category === 'bundling';
  const maxVisibleVariants = isBundle ? 3 : 4;
  const hasExtraVariants = product.variants.length > maxVisibleVariants;
  const visibleVariants =
    hasExtraVariants && !showAllVariants
      ? product.variants.slice(0, maxVisibleVariants)
      : product.variants;
  const originalPrice = Number(activeVariant.originalPrice) || 0;
  const hasDiscount = originalPrice > activeVariant.price;
  const discountPct = hasDiscount
    ? Math.round(((originalPrice - activeVariant.price) / originalPrice) * 100)
    : 0;
  const quantity = getCartQty(product.id, activeVariant.size);

  return (
    <article className="group bg-white rounded-2xl border border-[var(--color-border-subtle)] p-2.5 sm:p-3.5 flex flex-col justify-between transition-shadow hover:shadow-[0_10px_24px_rgba(17,19,21,0.07)] min-w-0">
      <div>
        {/* Clean Light Bottle Stage */}
        <div
          className={`relative aspect-square rounded-xl bg-[var(--color-surface-50)] overflow-hidden mb-2.5 sm:mb-3 flex items-center justify-center ${
            isEditorialPhoto ? 'p-0' : 'p-2.5 sm:p-3'
          }`}
        >
          <button
            type="button"
            onClick={() => onInspect(product, activeVariant)}
            className={
              isEditorialPhoto
                ? 'absolute inset-0 w-full h-full block'
                : 'w-full h-full flex items-center justify-center'
            }
            aria-label={`Lihat detail aroma ${product.name}`}
          >
            <img
              src={activeImage}
              alt={`${product.name} ${activeVariant.size}`}
              loading="lazy"
              decoding="async"
              onLoad={onImageLoad}
              className={
                isEditorialPhoto
                  ? 'w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.04]'
                  : 'w-full h-full object-contain drop-shadow-[0_10px_14px_rgba(17,19,21,0.12)] transition-transform duration-300 group-hover:scale-[1.04]'
              }
            />
          </button>

          <div className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 flex flex-col items-start gap-1">
            <span className="px-1.5 sm:px-2 py-0.5 rounded-md bg-white/95 border border-[var(--color-border-subtle)] text-[10px] sm:text-[11px] font-semibold text-[var(--color-ink-700)]">
              {isBundle ? 'Bundling' : product.gender}
            </span>
            {hasDiscount && (
              <span className="px-1.5 sm:px-2 py-0.5 rounded-md bg-[#B9382C] text-white text-[10px] font-bold">
                Hemat {discountPct}%
              </span>
            )}
            {isSoldOut && (
              <span className="px-2 py-0.5 rounded-md bg-[#9B1C1C] text-white text-[10px] font-bold">
                Habis
              </span>
            )}
            {isPreOrder && (
              <span className="px-2 py-0.5 rounded-md bg-[#EBC254] text-[#1C1917] text-[10px] font-bold">
                Pre-Order
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onToggleWishlist(product.id)}
            aria-label={
              isWishlisted
                ? `Hapus ${product.name} dari favorit`
                : `Simpan ${product.name} ke favorit`
            }
            aria-pressed={isWishlisted}
            className={`absolute top-1.5 right-1.5 w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center transition-colors shadow-2xs ${
              isWishlisted
                ? 'bg-[#C53030] text-white'
                : 'bg-white/95 text-[var(--color-ink-700)] hover:text-[#C53030]'
            }`}
          >
            <HeartIcon filled={isWishlisted} className="w-4 h-4" />
          </button>
        </div>

        {/* Product Title & Notes Link */}
        <div className="flex items-start justify-between gap-1.5 sm:gap-2">
          <h3 className="text-[13px] sm:text-[15px] font-bold text-[var(--color-ink-950)] leading-snug line-clamp-1">
            {product.name}
          </h3>
          <button
            type="button"
            onClick={() => onInspect(product, activeVariant)}
            className="text-[11px] sm:text-xs font-semibold text-[var(--color-accent-900)] underline underline-offset-2 hover:text-[var(--color-ink-950)] shrink-0"
          >
            Notes
          </button>
        </div>

        <p className="text-[11px] sm:text-xs text-[var(--color-ink-600)] mt-0.5 line-clamp-1">
          {product.scentFamily}
        </p>

        {/* Compact Size Chips */}
        <div className="mt-2 sm:mt-2.5 flex flex-wrap gap-1.5" role="group" aria-label={`Pilih ukuran ${product.name}`}>
          {visibleVariants.map((variant, idx) => {
            const isSelected = idx === safeIndex;
            return (
              <button
                key={variant.size}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                aria-pressed={isSelected}
                className={`min-h-8 px-2 sm:px-2.5 rounded-md text-[11px] font-semibold transition-colors border text-left ${
                  isSelected
                    ? 'bg-[var(--color-ink-950)] text-white border-[var(--color-ink-950)]'
                    : 'bg-[var(--color-surface-50)] text-[var(--color-ink-700)] border-[var(--color-border-subtle)] hover:border-[var(--color-ink-950)]'
                }`}
              >
                {variant.size}
              </button>
            );
          })}
          {hasExtraVariants && (
            <button
              type="button"
              onClick={() => setShowAllVariants((prev) => !prev)}
              className="min-h-8 px-2 rounded-md text-[11px] font-semibold border border-dashed border-[var(--color-border-strong)] text-[var(--color-ink-700)] hover:text-[var(--color-ink-950)] hover:border-[var(--color-ink-950)] transition-colors"
            >
              {showAllVariants ? 'Ringkas' : `+${product.variants.length - maxVisibleVariants} varian`}
            </button>
          )}
        </div>

        {/* Price */}
        <div className="mt-2 sm:mt-2.5 flex items-baseline flex-wrap gap-1.5">
          <p className="text-sm sm:text-base font-extrabold text-[var(--color-ink-950)] tabular-nums">
            {formatRupiah(activeVariant.price)}
          </p>
          {hasDiscount && (
            <p className="text-[11px] sm:text-xs font-medium text-[var(--color-ink-600)] line-through tabular-nums">
              {formatRupiah(originalPrice)}
            </p>
          )}
        </div>
      </div>

      {/* Add to Cart / Active Stepper */}
      <div className="mt-2.5 sm:mt-3">
        {quantity > 0 ? (
          <div className="w-full min-h-10 sm:min-h-11 rounded-xl bg-[var(--color-accent-900)] text-white flex items-center justify-between px-1">
            <button
              type="button"
              onClick={() => onDecrease(product.id, activeVariant.size)}
              aria-label={`Kurangi ${product.name} ${activeVariant.size}`}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center hover:bg-white/15 transition-colors"
            >
              <MinusIcon className="w-4 h-4" />
            </button>
            <span className="text-sm font-bold tabular-nums" aria-live="polite">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => onAdd(product, activeVariant)}
              aria-label={`Tambah ${product.name} ${activeVariant.size}`}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center hover:bg-white/15 transition-colors"
            >
              <PlusIcon className="w-4 h-4" />
            </button>
          </div>
        ) : isSoldOut ? (
          <button
            type="button"
            disabled
            className="w-full min-h-10 sm:min-h-11 px-2.5 sm:px-3 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-100)] text-xs sm:text-sm font-semibold text-[var(--color-ink-600)] inline-flex items-center justify-center"
          >
            Stok Habis
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onAdd(product, activeVariant)}
            className="w-full min-h-10 sm:min-h-11 px-2.5 sm:px-3 rounded-xl border border-[var(--color-border-subtle)] bg-white text-xs sm:text-sm font-semibold text-[var(--color-ink-950)] inline-flex items-center justify-center gap-1.5 hover:bg-[var(--color-accent-900)] hover:text-white hover:border-[var(--color-accent-900)] active:scale-[0.98] transition-colors"
          >
            <PlusIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>{isPreOrder ? 'Pre-Order' : 'Tambah'}</span>
          </button>
        )}
      </div>
    </article>
  );
}

export default memo(ProductCard);
