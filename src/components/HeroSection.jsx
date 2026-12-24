import React, { useState, useEffect } from 'react';
import { ArrowRightIcon, PlusIcon, MinusIcon, CloseIcon } from './Icons';
import { formatRupiah } from '../config/store';

const HERO_CONSTELLATION = [
  // Upper staggered arc (7 bottles)
  {
    id: 'mr-crush-special-edition',
    shortLabel: 'Mr. Crush',
    watermark: 'MR CRUSH',
    eyebrow: 'Special Edition · Fresh Aromatic',
    headline: 'Klasik, Bersih & Mudah Disukai Setiap Hari',
    subcopy:
      'Mr. Crush Special Edition dengan aroma maskulin yang segar dan hangat untuk menemani aktivitas harian Anda.',
    canvasClass: 'from-[#F4EFE2] via-[#FAF6EE] to-[#F1ECE2]',
    haloColor: 'rgba(227, 212, 179, 0.68)',
    pos: { left: '8%', top: '12%', rotate: -6, scale: 0.9, depth: 0.9 },
    delay: '0.2s',
  },
  {
    id: 'bc-love',
    shortLabel: 'LOVE BC',
    watermark: 'LOVE BC',
    eyebrow: 'BC Series 50ml · Floral Sweet',
    headline: 'Romantis & Mewah dalam Botol Eksklusif',
    subcopy:
      'Sentuhan pear, mawar, dan white musk dalam seri BC 50ml yang lembut namun berkelas untuk kencan dan acara formal.',
    canvasClass: 'from-[#F5E7EC] via-[#FAF1F4] to-[#F4EFE9]',
    haloColor: 'rgba(231, 199, 211, 0.65)',
    pos: { left: '22%', top: '8%', rotate: 4, scale: 0.92, depth: 0.95 },
    delay: '0.5s',
  },
  {
    id: '925-signature',
    shortLabel: '925 Signature',
    watermark: '925 SIGNATURE',
    eyebrow: 'Signature Edition 50ml · Clean Aromatic',
    headline: 'Kesegaran Ikonik & Bersih Sepanjang Hari',
    subcopy:
      'Botol kaca kristal Signature dengan aroma bergamot Italia, white tea, dan cedarwood yang rapi dan percaya diri.',
    canvasClass: 'from-[#EAF0F4] via-[#F4F7FA] to-[#F1EFEA]',
    haloColor: 'rgba(195, 214, 230, 0.7)',
    pos: { left: '36%', top: '5%', rotate: -3, scale: 0.98, depth: 1.05 },
    delay: '0.8s',
  },
  {
    id: 'fiore-the-lantis',
    variantMatch: '50ml (Fiore Signature)',
    heroImage: '/images/scentplus/FIORE-SIGNATURE-50ml.png',
    displayTitle: 'Fiore Signature',
    shortLabel: 'Fiore Signature',
    watermark: 'FIORE SIGNATURE',
    eyebrow: 'Signature 50ml · Fruity Floral Amber',
    headline: 'Cerah, Floral Modern & Hangat Memikat',
    subcopy:
      'Fiore Signature memadukan apricot, orange blossom, freesia, serta sentuhan hangat brown sugar dan dry amber yang tahan hingga 12 jam.',
    canvasClass: 'from-[#F6EAE0] via-[#FBF3EC] to-[#F4EFE8]',
    haloColor: 'rgba(232, 180, 134, 0.72)',
    pos: { left: '50%', top: '5%', rotate: 1, scale: 0.96, depth: 1.06 },
    delay: '0.95s',
  },
  {
    id: 'staycation',
    shortLabel: 'Staycation',
    watermark: 'STAYCATION',
    eyebrow: 'Extrait de Parfum 50ml · Sweet Woody',
    headline: 'Hangat & Menenangkan di Setiap Momen',
    subcopy:
      'Bergamot, praline, dan vanilla bean yang lembut namun meninggalkan jejak manis memikat hingga 12 jam.',
    canvasClass: 'from-[#E2EFE9] via-[#EFF6F2] to-[#F6F1E8]',
    haloColor: 'rgba(187, 222, 207, 0.65)',
    pos: { left: '64%', top: '6%', rotate: 4, scale: 0.98, depth: 1.05 },
    delay: '1.1s',
  },
  {
    id: 'bc-505',
    shortLabel: '505 BC',
    watermark: '505 BC',
    eyebrow: 'BC Series 50ml · Woody Amber',
    headline: 'Kayu Hangat & Rempah untuk Momen Sore',
    subcopy:
      'Perpaduan grapefruit, cinnamon, dan amberwood berdaya tahan tinggi yang memancarkan aura tenang dan dewasa.',
    canvasClass: 'from-[#F2ECE0] via-[#F8F4EC] to-[#EFECE5]',
    haloColor: 'rgba(224, 208, 179, 0.65)',
    pos: { left: '78%', top: '8%', rotate: -4, scale: 0.92, depth: 0.95 },
    delay: '1.5s',
  },
  {
    id: 'bc-place',
    shortLabel: 'PLACE BC',
    watermark: 'PLACE BC',
    eyebrow: 'BC Series 50ml · Fresh Ozonic',
    headline: 'Kesegaran Udara Terbuka yang Modern',
    subcopy:
      'Lemon, sea salt, dan cedar kering yang rapi dan menenangkan untuk aktivitas harian maupun travelling.',
    canvasClass: 'from-[#E0ECF2] via-[#EFF5F8] to-[#F3F2EC]',
    haloColor: 'rgba(184, 212, 228, 0.65)',
    pos: { left: '92%', top: '12%', rotate: 5, scale: 0.9, depth: 0.9 },
    delay: '1.9s',
  },

  // Lower staggered foreground wave (6 bottles centered in upper valleys)
  {
    id: 'bc-925',
    shortLabel: '925 BC',
    watermark: 'BC SERIES',
    eyebrow: 'BC Series 50ml · Clean Aromatic',
    headline: 'Kesegaran Rapi dari Pagi Sampai Malam',
    subcopy:
      '925 BC Edition memadukan bergamot, tea leaf, dan cedarwood untuk performa bersih yang tahan hingga 10 jam.',
    canvasClass: 'from-[#D9EBE4] via-[#EBF4F0] to-[#F4F1E8]',
    haloColor: 'rgba(176, 214, 199, 0.68)',
    pos: { left: '14%', top: '51%', rotate: 5, scale: 0.98, depth: 1.2 },
    delay: '0.4s',
  },
  {
    id: 'dominant',
    shortLabel: 'Dominant',
    watermark: 'DOMINANT',
    eyebrow: 'Extrait de Parfum 50ml · Woody Leather',
    headline: 'Karakter Tegas yang Mencuri Perhatian',
    subcopy:
      'Saffron, smoky leather, dan dark oud dirancang untuk aura percaya diri dengan proyeksi kuat hingga 12 jam.',
    canvasClass: 'from-[#E2E5E9] via-[#EFEFEF] to-[#F3EFE8]',
    haloColor: 'rgba(199, 204, 212, 0.7)',
    pos: { left: '28.5%', top: '46%', rotate: -4, scale: 1.02, depth: 1.28 },
    delay: '0.9s',
  },
  {
    id: 'dominant-wild',
    shortLabel: 'Dominant Wild',
    watermark: 'DOMINANT WILD',
    eyebrow: 'New Release 50ml · Wild Woody & Amber',
    headline: 'Karisma Liar & Berani yang Tak Terlupakan',
    subcopy:
      'Edisi terbaru Dominant dengan black pepper, smoky woods, dan dark amber untuk proyeksi kuat hingga 12 jam.',
    canvasClass: 'from-[#EFE2D5] via-[#F7EFE6] to-[#ECEAE6]',
    haloColor: 'rgba(227, 185, 142, 0.72)',
    pos: { left: '43%', top: '41%', rotate: 2, scale: 1.1, depth: 1.42 },
    delay: '0s',
  },
  {
    id: 'elite',
    shortLabel: 'Elite',
    watermark: 'ELITE PROPLAYER',
    eyebrow: 'Extrait de Parfum · Bold Aromatic',
    headline: 'Aura Bold, Classy & Penuh Karisma',
    subcopy:
      'Elite Proplayer Extrait de Parfum dirancang dengan karakter spicy amber yang kuat dan tahan lama sepanjang acara.',
    canvasClass: 'from-[#F5E6D3] via-[#FAF0E4] to-[#F2ECE4]',
    haloColor: 'rgba(235, 182, 120, 0.72)',
    pos: { left: '57%', top: '42%', rotate: -2, scale: 1.08, depth: 1.38 },
    delay: '0.6s',
  },
  {
    id: 'side-effect',
    shortLabel: 'Side Effect Wild',
    watermark: 'SIDE EFFECT',
    eyebrow: 'New Bottle 50ml · Boozy Vanilla & Spice',
    headline: 'Hangat, Intens, dan Susah Dilupakan',
    subcopy:
      'Botol baru Side Effect Wild dengan perpaduan kayu manis, rum accord, dan Madagascar vanilla yang memikat di momen malam.',
    canvasClass: 'from-[#D9EFE2] via-[#ECF6F0] to-[#F2F1EA]',
    haloColor: 'rgba(167, 217, 186, 0.68)',
    pos: { left: '71.5%', top: '47%', rotate: 3, scale: 1.02, depth: 1.28 },
    delay: '1.2s',
  },
  {
    id: 'bc-wg',
    shortLabel: 'WG BC',
    watermark: 'WG BC',
    eyebrow: 'BC Series 50ml · Gourmand Amber',
    headline: 'Elegan & Kaya Aroma untuk Acara Khusus',
    subcopy:
      'Saffron, praline, dan ambergris dalam seri BC 50ml dengan ketahanan ekstra untuk penampilan berkelas.',
    canvasClass: 'from-[#EFE8DF] via-[#F7F3EC] to-[#EFECE7]',
    haloColor: 'rgba(218, 201, 176, 0.65)',
    pos: { left: '86%', top: '51%', rotate: -5, scale: 0.96, depth: 1.18 },
    delay: '1.7s',
  },
];

const DEFAULT_CANVAS = 'from-[#DCE8E3] via-[#EBF2EF] to-[#F4EFE6]';

export default function HeroSection({
  products,
  getCartQty,
  onAddFeatured,
  onDecreaseFeatured,
  onInspectProduct,
  onOpenSampleClaim,
}) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const handler = (e) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || isPaused || selectedId !== null) return undefined;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev === 0 ? 1 : 0));
    }, 7500);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, isPaused, selectedId]);

  const lineup = HERO_CONSTELLATION.map((item) => {
    const product = products.find((p) => p.id === item.id);
    const variant50 =
      (item.variantMatch &&
        product?.variants.find((v) => v.size === item.variantMatch)) ||
      product?.variants.find((v) => v.size.includes('50ml')) ||
      product?.variants[product.variants.length - 1];
    return {
      ...item,
      product,
      variant: variant50,
      displayImage: item.heroImage || variant50?.image,
      displayName: item.displayTitle || product?.name,
    };
  }).filter((item) => item.product && item.variant);

  const selectedItem = lineup.find((item) => item.id === selectedId) || null;

  const handlePointerMove = (e) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    setPointer({ x: nx, y: ny });
  };

  const handlePointerLeave = () => {
    setPointer({ x: 0, y: 0 });
  };

  const activeCanvas =
    activeSlide === 1
      ? 'from-[#E4F2EC] via-[#F2F9F5] to-[#EDF4F0]'
      : selectedItem
      ? selectedItem.canvasClass
      : DEFAULT_CANVAS;
  const activeWatermark =
    activeSlide === 1
      ? 'FREE VIAL 5ML'
      : selectedItem
      ? selectedItem.watermark
      : 'SCENTPLUS';
  const activeCartQty = selectedItem
    ? getCartQty(selectedItem.product.id, selectedItem.variant.size)
    : 0;

  return (
    <section id="beranda" className="pt-3 sm:pt-3.5 pb-6 sm:pb-8">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseMove={handlePointerMove}
          onMouseLeave={() => {
            setIsPaused(false);
            handlePointerLeave();
          }}
          className={`relative overflow-hidden rounded-[24px] sm:rounded-[30px] bg-gradient-to-br ${activeCanvas} transition-colors duration-700 min-h-[420px] sm:min-h-[440px] lg:min-h-[430px] flex flex-col justify-between border border-black/[0.04]`}
        >
          {/* Top Status & Slide Switcher Row */}
          <div className="relative z-30 flex items-center justify-between gap-2 px-5 sm:px-7 lg:px-9 pt-3.5 sm:pt-4 flex-wrap">
            <div className="hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 border border-white text-xs font-bold text-[var(--color-ink-950)] shadow-2xs">
              <span
                className="w-2 h-2 rounded-full bg-[var(--color-accent-900)]"
                aria-hidden="true"
              />
              <span>
                {activeSlide === 1
                  ? 'Promo Spesial · Gratis Vial 5ml'
                  : selectedItem
                  ? `${selectedItem.displayName} · 50ml`
                  : 'Klik botol untuk detail'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto sm:justify-end">
              {selectedItem && activeSlide === 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="hidden sm:inline-flex items-center gap-1.5 min-h-9 px-3.5 rounded-full bg-white/90 hover:bg-white text-xs font-bold text-[var(--color-ink-950)] border border-white shadow-xs transition-all"
                >
                  <CloseIcon className="w-3.5 h-3.5" />
                  <span>Tutup Detail</span>
                </button>
              )}

              <div
                className="flex flex-1 sm:flex-none items-center p-1 rounded-full bg-white/90 border border-white shadow-2xs"
                role="tablist"
                aria-label="Slide Banner Utama"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeSlide === 0}
                  onClick={() => setActiveSlide(0)}
                  className={`flex-1 sm:flex-none min-h-9 px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent-900)] focus-visible:ring-offset-1 ${
                    activeSlide === 0
                      ? 'bg-[var(--color-ink-950)] text-white'
                      : 'text-[var(--color-ink-700)] hover:text-[var(--color-ink-950)]'
                  }`}
                >
                  Koleksi 50ml
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeSlide === 1}
                  onClick={() => {
                    setSelectedId(null);
                    setActiveSlide(1);
                  }}
                  className={`flex-1 sm:flex-none min-h-9 px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent-900)] focus-visible:ring-offset-1 ${
                    activeSlide === 1
                      ? 'bg-[#153E30] text-white'
                      : 'text-[var(--color-ink-700)] hover:text-[var(--color-ink-950)]'
                  }`}
                >
                  Gratis Vial 5ml
                </button>
              </div>
            </div>
          </div>

          {/* Dynamic Oversized Display Wordmark */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-x-0 top-20 sm:top-10 flex justify-center overflow-hidden"
            style={{
              transform: `translate3d(${pointer.x * -14}px, ${pointer.y * -6}px, 0)`,
              transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <span
              key={`wm-${activeWatermark}`}
              className="animate-hero-watermark font-[family-name:var(--font-display)] font-extrabold tracking-[-0.03em] leading-none text-white/80 text-[clamp(3.4rem,13vw,10.5rem)] whitespace-nowrap"
            >
              {activeWatermark}
            </span>
          </div>

          {activeSlide === 1 ? (
            /* SLIDE 2: GRATIS VIAL 5ML PROMO SPOTLIGHT */
            <div className="relative z-20 flex-1 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 px-5 sm:px-8 lg:px-12 py-6 sm:py-8">
              <div className="lg:col-span-7 space-y-3 text-center lg:text-left">
                <span className="inline-block text-[11px] font-bold uppercase tracking-[0.14em] text-[#153E30]">
                  Sampel Parfum Gratis · 5ml
                </span>
                <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-4xl font-extrabold text-[var(--color-ink-950)] leading-tight">
                  Coba Aroma SCENTPLUS Gratis Ukuran 5ml
                </h1>
                <p className="text-sm sm:text-base text-[var(--color-ink-700)] max-w-xl mx-auto lg:mx-0 leading-relaxed">
                  Klik tombol di bawah untuk klaim Free Vial 5ml varian random sesuai stok. Chat WhatsApp CS resmi akan langsung terbuka.
                </p>
                <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
                  <button
                    type="button"
                    onClick={onOpenSampleClaim}
                    className="inline-flex items-center gap-2.5 min-h-11 pl-5 pr-1.5 py-1 rounded-full bg-[#153E30] text-white text-sm font-semibold hover:bg-[#1B4D3C] transition-colors shadow-sm"
                  >
                    <span>Klaim Free Vial 5ml</span>
                    <span className="w-8 h-8 rounded-full bg-white text-[#153E30] flex items-center justify-center">
                      <ArrowRightIcon className="w-4 h-4" />
                    </span>
                  </button>
                  <a
                    href="#koleksi"
                    className="inline-flex items-center justify-center min-h-11 px-5 rounded-full bg-white border border-[var(--color-border-subtle)] text-sm font-semibold text-[var(--color-ink-950)] hover:border-[var(--color-ink-950)] transition-colors"
                  >
                    Lihat Semua Koleksi
                  </a>
                </div>
              </div>

              <div className="lg:col-span-5 flex items-center justify-center">
                <div
                  onClick={onOpenSampleClaim}
                  className="cursor-pointer group rounded-3xl bg-white p-4 sm:p-5 shadow-[0_18px_36px_rgba(17,19,21,0.10)] border border-white max-w-[260px] sm:max-w-[300px] w-full transition-transform hover:-translate-y-1"
                >
                  <div className="aspect-square rounded-2xl bg-[var(--color-surface-50)] overflow-hidden flex items-center justify-center">
                    <img
                      src="/images/scentplus/FIORE-SIGNATURE-5ml.jpg"
                      alt="Free Vial 5ml SCENTPLUS"
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-extrabold text-[var(--color-ink-950)]">
                        Free Vial 5ml
                      </p>
                      <p className="text-[11px] text-[var(--color-ink-600)]">
                        Varian Random · Gratis
                      </p>
                    </div>
                    <span className="text-xs font-bold text-[#153E30]">
                      Klaim &rarr;
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* DESKTOP / TABLET: Abstract Floating Constellation Stage (13 Bottles) */}
          <div
            role="group"
            aria-label="Koleksi botol parfum Scentplus 50ml"
            className="hidden md:block relative z-10 w-full h-[270px] lg:h-[276px] xl:h-[296px] my-0.5"
          >
            {lineup.map((item) => {
              const isSelected = selectedId === item.id;
              const hasSelection = selectedId !== null;
              const isPriorityBottle = ['925-signature', 'fiore-the-lantis', 'staycation', 'dominant-wild', 'elite'].includes(item.id);
              const px = pointer.x * 7 * item.pos.depth;
              const py = pointer.y * 5 * item.pos.depth;

              return (
                <div
                  key={item.id}
                  style={{
                    left: item.pos.left,
                    top: item.pos.top,
                    transform: `translate3d(calc(-50% + ${px}px), ${py}px, 0)`,
                    transition: 'transform 300ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className={`absolute ${
                    isSelected ? 'z-30' : 'z-10 hover:z-20'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedId((prev) => (prev === item.id ? null : item.id))
                    }
                    aria-pressed={isSelected}
                    aria-label={`Pilih ${item.product.name} 50ml`}
                    style={{
                      transform: isSelected
                        ? 'scale(1.22) rotate(0deg)'
                        : hasSelection
                        ? `scale(${item.pos.scale * 0.88}) rotate(${item.pos.rotate}deg)`
                        : `scale(${item.pos.scale}) rotate(${item.pos.rotate}deg)`,
                    }}
                    className={`group relative flex flex-col items-center focus:outline-none transition-all duration-500 ease-out ${
                      hasSelection && !isSelected
                        ? 'opacity-45 hover:opacity-95'
                        : 'opacity-100'
                    }`}
                  >
                    {/* Studio Halo behind active or hovered bottle */}
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute -inset-4 rounded-full blur-2xl transition-opacity duration-500 ${
                        isSelected
                          ? 'opacity-100'
                          : 'opacity-0 group-hover:opacity-75'
                      }`}
                      style={{ backgroundColor: item.haloColor }}
                    />

                    {/* Floating Bottle */}
                    <div
                      className="animate-hero-bottle-float relative z-10 transition-transform duration-300 group-hover:-translate-y-2 group-hover:scale-110"
                      style={{ animationDelay: item.delay }}
                    >
                      <img
                        src={item.displayImage}
                        alt={`Botol parfum Scentplus ${item.displayName} 50ml`}
                        width="160"
                        height="200"
                        loading="eager"
                        decoding="async"
                        fetchPriority={isPriorityBottle ? 'high' : 'auto'}
                        className={`w-22 h-26 lg:w-[96px] lg:h-[112px] xl:w-[104px] xl:h-[120px] object-contain transition-all duration-300 ${
                          isSelected
                            ? 'drop-shadow-[0_24px_24px_rgba(17,19,21,0.28)]'
                            : 'drop-shadow-[0_14px_16px_rgba(17,19,21,0.18)] group-hover:drop-shadow-[0_20px_22px_rgba(17,19,21,0.24)]'
                        }`}
                      />
                    </div>

                    {/* Floating Name Tag on Hover or Active */}
                    <span
                      className={`relative z-20 -mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap border transition-all duration-300 ${
                        isSelected
                          ? 'opacity-100 translate-y-0 bg-[var(--color-ink-950)] text-white border-[var(--color-ink-950)] shadow-xs'
                          : 'opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 bg-white/95 text-[var(--color-ink-950)] border-white shadow-xs'
                      }`}
                    >
                      {item.shortLabel}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>

          {/* MOBILE: scroll hint so shoppers know all bottles are swipeable */}
          <p className="md:hidden relative z-10 px-6 pt-2 flex items-center justify-end gap-1 text-[11px] font-semibold text-[var(--color-ink-700)]">
            <span>Geser untuk lihat semua botol</span>
            <ArrowRightIcon className="w-3 h-3" />
          </p>

          {/* MOBILE: Staggered Abstract Cluster (Scrollable 2-row wave) */}
          <div
            role="group"
            aria-label="Koleksi botol parfum Scentplus 50ml"
            className="md:hidden relative z-10 px-4 py-4 overflow-x-auto no-scrollbar"
          >
            <div className="grid grid-flow-col grid-rows-2 gap-x-4 gap-y-3 w-max px-2 py-2">
              {lineup.map((item, idx) => {
                const isSelected = selectedId === item.id;
                const hasSelection = selectedId !== null;
                const staggerOffset = idx % 2 === 0 ? 'translate-y-0' : 'translate-y-2.5';

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      setSelectedId((prev) => (prev === item.id ? null : item.id))
                    }
                    aria-pressed={isSelected}
                    aria-label={`Pilih ${item.product.name} 50ml`}
                    className={`relative flex flex-col items-center focus:outline-none transition-all duration-300 ${staggerOffset} ${
                      isSelected
                        ? 'scale-110 z-20'
                        : hasSelection
                        ? 'opacity-50 scale-95'
                        : 'opacity-100'
                    }`}
                  >
                    <div
                      className="animate-hero-bottle-float"
                      style={{ animationDelay: item.delay }}
                    >
                      <img
                        src={item.displayImage}
                        alt={`Botol parfum Scentplus ${item.displayName} 50ml`}
                        width="110"
                        height="130"
                        loading={idx >= 6 ? 'lazy' : 'eager'}
                        decoding="async"
                        fetchPriority={idx < 4 ? 'high' : 'auto'}
                        style={{
                          transform: isSelected
                            ? 'rotate(0deg)'
                            : `rotate(${item.pos.rotate}deg)`,
                        }}
                        className="w-20 h-24 object-contain drop-shadow-[0_12px_14px_rgba(17,19,21,0.18)] transition-transform duration-300"
                      />
                    </div>
                    <span
                      className={`mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap border ${
                        isSelected
                          ? 'bg-[var(--color-ink-950)] text-white border-[var(--color-ink-950)]'
                          : 'bg-white/85 text-[var(--color-ink-900)] border-white'
                      }`}
                    >
                      {item.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom Row: Overview Bar OR Revealed 2 Detail Cards */}
          <div className="relative z-30 px-5 sm:px-7 lg:px-9 pb-3.5 sm:pb-4">
            {selectedItem ? (
              <div
                key={`detail-${selectedItem.id}`}
                className="flex flex-col lg:flex-row lg:items-end justify-between gap-4"
              >
                {/* Left Copy Card */}
                <div className="animate-hero-copy max-w-lg bg-white/95 rounded-2xl p-4 sm:p-5 border border-white shadow-[0_12px_28px_rgba(17,19,21,0.1)]">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-accent-900)] pt-1 sm:pt-0">
                      {selectedItem.eyebrow}
                    </p>
                    <button
                      type="button"
                      onClick={() => setSelectedId(null)}
                      aria-label="Tutup detail parfum"
                      className="sm:hidden inline-flex items-center gap-1 min-h-8 px-2.5 rounded-full bg-[var(--color-surface-100)] text-[11px] font-bold text-[var(--color-ink-900)] shrink-0"
                    >
                      <CloseIcon className="w-3 h-3" />
                      <span>Tutup</span>
                    </button>
                  </div>
                  <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-[28px] font-extrabold text-[var(--color-ink-950)] leading-tight mt-1">
                    {selectedItem.headline}
                  </h1>
                  <p className="text-sm text-[var(--color-ink-700)] leading-relaxed mt-1.5 mb-4">
                    {selectedItem.subcopy}
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        onAddFeatured(selectedItem.product, selectedItem.variant)
                      }
                      className="inline-flex items-center gap-2.5 min-h-11 pl-5 pr-1.5 py-1 rounded-full bg-[var(--color-ink-950)] text-white text-sm font-semibold hover:bg-[var(--color-accent-900)] active:scale-[0.98] transition-all"
                    >
                      <span>Pesan {selectedItem.shortLabel} 50ml</span>
                      <span className="w-8 h-8 rounded-full bg-white text-[var(--color-ink-950)] flex items-center justify-center">
                        <ArrowRightIcon className="w-4 h-4" />
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onInspectProduct(selectedItem.product, selectedItem.variant)
                      }
                      className="inline-flex items-center justify-center min-h-11 px-4 rounded-full bg-white border border-[var(--color-border-subtle)] text-sm font-semibold text-[var(--color-ink-950)] hover:border-[var(--color-ink-950)] transition-colors"
                    >
                      Lihat Notes
                    </button>
                  </div>
                </div>

                {/* Right Quick-Add Card */}
                <div className="animate-hero-copy self-start lg:self-end bg-white rounded-2xl p-3 shadow-[0_12px_28px_rgba(17,19,21,0.12)] border border-[var(--color-border-subtle)] w-full sm:w-60 flex sm:flex-col items-center sm:items-stretch gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      onInspectProduct(selectedItem.product, selectedItem.variant)
                    }
                    className="w-16 h-16 sm:w-full sm:h-24 rounded-xl bg-[var(--color-surface-50)] overflow-hidden shrink-0 flex items-center justify-center p-2 hover:bg-[var(--color-surface-100)] transition-colors"
                    aria-label={`Lihat detail aroma ${selectedItem.product.name}`}
                  >
                    <img
                      src={selectedItem.displayImage}
                      alt={`${selectedItem.displayName} ${selectedItem.variant.size}`}
                      width="110"
                      height="110"
                      className="w-full h-full object-contain"
                    />
                  </button>
                  <div className="flex-1 flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-[var(--color-ink-600)] truncate">
                        {selectedItem.product.gender} &middot; {selectedItem.variant.size}
                      </p>
                      <p className="text-sm font-bold text-[var(--color-ink-950)] leading-snug truncate">
                        {selectedItem.displayName}
                      </p>
                      <p className="text-xs font-bold text-[var(--color-ink-700)] mt-0.5">
                        {formatRupiah(selectedItem.variant.price)}
                      </p>
                    </div>

                    {activeCartQty > 0 ? (
                      <div className="inline-flex items-center rounded-full bg-[var(--color-accent-900)] text-white p-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            onDecreaseFeatured(
                              selectedItem.product.id,
                              selectedItem.variant.size
                            )
                          }
                          aria-label={`Kurangi ${selectedItem.product.name}`}
                          className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/15"
                        >
                          <MinusIcon className="w-3.5 h-3.5" />
                        </button>
                        <span
                          className="min-w-5 text-center text-xs font-bold"
                          aria-live="polite"
                        >
                          {activeCartQty}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onAddFeatured(selectedItem.product, selectedItem.variant)
                          }
                          aria-label={`Tambah ${selectedItem.product.name}`}
                          className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/15"
                        >
                          <PlusIcon className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          onAddFeatured(selectedItem.product, selectedItem.variant)
                        }
                        aria-label={`Tambah ${selectedItem.product.name} ${selectedItem.variant.size} ke keranjang`}
                        className="w-11 h-11 rounded-full bg-[var(--color-accent-900)] text-white flex items-center justify-center hover:bg-[var(--color-accent-800)] active:scale-95 transition-all shrink-0"
                      >
                        <PlusIcon className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              /* Clean Overview Bar before a bottle is clicked */
              <div className="animate-hero-copy bg-white/95 rounded-2xl px-4 py-3 sm:px-5 sm:py-3 border border-white shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="font-[family-name:var(--font-display)] text-lg sm:text-xl font-extrabold text-[var(--color-ink-950)] leading-snug">
                    Extrait de Parfum Tahan Lama untuk Setiap Momen
                  </h1>
                  <p className="text-xs sm:text-sm text-[var(--color-ink-700)] mt-0.5">
                    Klik salah satu dari {lineup.length} botol parfum di atas untuk membuka detail karakter aroma &amp; pesan cepat 50ml.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 shrink-0 w-full sm:w-auto">
                  <a
                    href="#koleksi"
                    className="inline-flex items-center justify-between sm:justify-start gap-2 min-h-11 sm:min-h-10 pl-5 sm:pl-4 pr-1.5 py-1 rounded-full bg-[var(--color-ink-950)] text-white text-sm font-semibold whitespace-nowrap hover:bg-[var(--color-accent-900)] transition-colors"
                  >
                    <span>Belanja Sekarang</span>
                    <span className="w-7 h-7 rounded-full bg-white text-[var(--color-ink-950)] flex items-center justify-center">
                      <ArrowRightIcon className="w-3.5 h-3.5" />
                    </span>
                  </a>
                  <a
                    href="#scent-finder"
                    className="inline-flex items-center justify-center min-h-11 sm:min-h-10 px-4 rounded-full bg-white border border-[var(--color-border-subtle)] text-sm font-semibold whitespace-nowrap text-[var(--color-ink-950)] hover:border-[var(--color-ink-950)] transition-colors"
                  >
                    Scent Finder
                  </a>
                </div>
              </div>
            )}
          </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
