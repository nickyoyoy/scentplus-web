import React from 'react';
import { ArrowRightIcon, WhatsAppIcon } from './Icons';
import { STORE_CONFIG } from '../config/store';

export function MidEditorialBanner({ onJumpToBcSeries }) {
  return (
    <section aria-label="Koleksi BC Series 50ml" className="py-5 sm:py-7">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Compact horizontal banner matching reference video pale-blue card */}
        <div className="rounded-[24px] sm:rounded-[28px] bg-[var(--color-surface-sky)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center gap-5 sm:gap-6 px-5 py-6 sm:px-10 sm:py-8">
          <div className="lg:col-span-5 flex items-center justify-center gap-4">
            <img
              src="/images/scentplus/BC/925%20BC%2050ml.png"
              alt="Botol Scentplus 925 BC 50ml"
              width="200"
              height="220"
              loading="lazy"
              className="h-32 sm:h-48 w-auto object-contain drop-shadow-[0_14px_18px_rgba(17,19,21,0.14)]"
            />
            <img
              src="/images/scentplus/BC/LOVE%20BC%2050ml.png"
              alt="Botol Scentplus LOVE BC 50ml"
              width="200"
              height="220"
              loading="lazy"
              className="h-32 sm:h-48 w-auto object-contain drop-shadow-[0_14px_18px_rgba(17,19,21,0.14)]"
            />
          </div>

          <div className="lg:col-span-7 lg:pl-4 text-center lg:text-left">
            <h2 className="font-[family-name:var(--font-display)] text-xl sm:text-3xl font-bold text-[var(--color-ink-950)] leading-tight">
              BC Series 50ml &amp; 100ml. Karakter Aroma Lebih Dalam.
            </h2>
            <p className="text-sm sm:text-[15px] text-[var(--color-ink-700)] leading-relaxed mt-2.5 max-w-lg mx-auto lg:mx-0">
              Lima varian eksklusif (925, 505, LOVE, PLACE, dan WG) dalam botol kaca 50ml &amp; 100ml dengan daya tahan hingga 12 jam.
            </p>
            <div className="mt-5 flex justify-center lg:justify-start">
              <button
                type="button"
                onClick={onJumpToBcSeries}
                className="inline-flex items-center gap-3 min-h-11 pl-5 pr-1.5 py-1 rounded-full bg-[var(--color-ink-950)] text-white text-sm font-semibold hover:bg-[var(--color-accent-900)] transition-colors"
              >
                <span>Lihat BC Series</span>
                <span className="w-8 h-8 rounded-full bg-white text-[var(--color-ink-950)] flex items-center justify-center">
                  <ArrowRightIcon className="w-4 h-4" />
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function PromoCardsRow({
  promos: customPromos,
  whatsappCsNumber,
  onClaimPromo,
  onOpenSampleClaim,
  onJumpToCatalog,
}) {
  const waNumber = whatsappCsNumber || STORE_CONFIG.whatsappCsNumber;
  const buildWaUrl = (text) =>
    `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;

  const defaultPromos = [
    {
      id: 'promo-coming-soon-1',
      topBg: 'bg-[#153E30]',
      topText: 'text-white',
      bottomBg: 'bg-[#EAF5F0]',
      title: 'Gratis Vial 5ml',
      description:
        'Coba aroma SCENTPLUS gratis ukuran 5ml (varian random). Langsung klik untuk klaim lewat CS WhatsApp resmi.',
      image: '/images/promos/gratis-vial-5ml.jpg',
      alt: 'Sampel gratis vial parfum Scentplus 5ml',
      actionLabel: 'Klaim Free Vial 5ml via CS WhatsApp',
      actionType: 'sample-claim',
    },
    {
      id: 'promo-coming-soon-2',
      topBg: 'bg-[#B9382C]',
      topText: 'text-white',
      bottomBg: 'bg-[#FBEFEF]',
      title: 'Konsultasi Aroma Gratis',
      description:
        'Bingung pilih wangi untuk kerja, harian, atau kado? Ceritakan seleramu, CS WhatsApp kami siap bantu pilihkan.',
      image: '/images/promos/konsultasi-aroma.jpg',
      alt: 'Konsultasi aroma gratis SCENTPLUS 925 Signature dan Fiore Signature',
      actionLabel: 'Konsultasi aroma gratis ke CS WhatsApp',
      actionType: 'whatsapp',
      waMessage:
        'Halo CS SCENTPLUS, saya ingin konsultasi rekomendasi aroma parfum yang cocok untuk saya.',
    },
    {
      id: 'promo-coming-soon-3',
      topBg: 'bg-[#EBC254]',
      topText: 'text-[#1C1917]',
      bottomBg: 'bg-[#FCF7E8]',
      title: 'Pesan Lebih Hemat via CS',
      description:
        'Pesan langsung lewat CS WhatsApp resmi tanpa biaya admin tambahan—respons cepat, ramah & 100% original.',
      image: '/images/promos/pesan-hemat-cs.jpg',
      alt: 'Pesan hemat langsung ke CS WhatsApp SCENTPLUS Side Effect Wild',
      actionLabel: 'Pesan hemat langsung ke CS WhatsApp',
      actionType: 'whatsapp',
      waMessage:
        'Halo CS SCENTPLUS, saya ingin tanya harga & pesan parfum langsung lewat CS resmi.',
    },
  ];

  const defaultById = Object.fromEntries(defaultPromos.map((d) => [d.id, d]));

  const promos = (customPromos && customPromos.length > 0 ? customPromos : defaultPromos).map((p, idx) => {
    const isLegacyPlaceholder =
      p.title === 'Promo Coming Soon' ||
      (p.id === 'promo-coming-soon-1' &&
        (p.description?.includes('Isi data singkat') ||
          p.image === '/images/scentplus/FIORE-SIGNATURE-5ml.jpg'));
    const normalized = isLegacyPlaceholder ? defaultById[p.id] || defaultPromos[idx] || p : p;
    const defaultWaMsg =
      normalized.waMessage ||
      defaultById[normalized.id]?.waMessage ||
      'Halo CS Scentplus, saya ingin tanya info promo & rekomendasi aroma parfum.';
    const href = normalized.actionType === 'whatsapp' ? buildWaUrl(defaultWaMsg) : normalized.href;
    const handleCardAction =
      normalized.actionType === 'sample-claim'
        ? onOpenSampleClaim
        : normalized.actionType === 'promo'
        ? onClaimPromo
        : normalized.actionType === 'whatsapp'
        ? () => window.open(href, '_blank', 'noopener,noreferrer')
        : onJumpToCatalog;

    return {
      ...normalized,
      href,
      onClick: handleCardAction,
    };
  });

  return (
    <section id="promo" aria-label="Layanan & promo resmi Scentplus" className="py-4 sm:py-6">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {promos.map((promo) => (
            <article
              key={promo.id}
              onClick={promo.onClick}
              className={`rounded-[22px] overflow-hidden flex flex-col justify-between ${promo.bottomBg} border border-black/5 ${
                promo.onClick ? 'cursor-pointer hover:shadow-md transition-shadow' : ''
              }`}
            >
              {/* Compact Colored Top Header */}
              <div className={`${promo.topBg} ${promo.topText} px-5 pt-5 pb-12`}>
                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold leading-snug">
                  {promo.title}
                </h3>
              </div>

              {/* Compact Visual Stage */}
              <div className="-mt-9 px-5">
                {promo.image?.includes('/images/promos/') ? (
                  <div className="rounded-2xl bg-white h-44 sm:h-40 overflow-hidden shadow-xs border border-white/80">
                    <img
                      src={promo.image}
                      alt={promo.alt}
                      width="480"
                      height="270"
                      loading="lazy"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                ) : (
                  <div className="rounded-2xl bg-white h-40 flex items-center justify-center p-3 shadow-xs">
                    <img
                      src={promo.image}
                      alt={promo.alt}
                      width="140"
                      height="140"
                      loading="lazy"
                      className="h-full w-auto object-contain"
                    />
                  </div>
                )}
              </div>

              {/* Bottom Copy & Action */}
              <div className="p-5 pt-4 flex items-end justify-between gap-3">
                <p className="text-sm text-[var(--color-ink-700)] leading-relaxed">
                  {promo.description}
                </p>
                {promo.href ? (
                  <a
                    href={promo.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    aria-label={promo.actionLabel}
                    className="w-11 h-11 rounded-full bg-[var(--color-ink-950)] text-white flex items-center justify-center shrink-0 hover:bg-[var(--color-accent-900)] transition-colors"
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      promo.onClick?.();
                    }}
                    aria-label={promo.actionLabel}
                    className="w-11 h-11 rounded-full bg-[var(--color-ink-950)] text-white flex items-center justify-center shrink-0 hover:bg-[var(--color-accent-900)] transition-colors"
                  >
                    <ArrowRightIcon className="w-4 h-4" />
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function MarketplaceBanner({ onOpenCart }) {
  return (
    <section aria-label="Kanal resmi pemesanan Scentplus" className="py-6 sm:py-8">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-[24px] sm:rounded-[28px] bg-[var(--color-surface-sky)] px-6 py-7 sm:px-10 sm:py-8 grid grid-cols-1 lg:grid-cols-12 items-center gap-6">
          <div className="lg:col-span-7">
            <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-[var(--color-ink-950)] leading-tight">
              Siap Pesan Aroma Pilihan Anda?
            </h2>
            <p className="text-sm sm:text-[15px] text-[var(--color-ink-700)] leading-relaxed mt-2 max-w-lg">
              Checkout langsung ke CS WhatsApp resmi Scentplus atau kunjungi toko resmi kami di marketplace favorit Anda.
            </p>

            <div className="mt-5 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5">
              <button
                type="button"
                onClick={onOpenCart}
                className="inline-flex items-center justify-center gap-2 min-h-11 px-5 rounded-xl bg-[#15803D] text-white text-sm font-semibold hover:bg-[#166534] transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>Checkout via CS WhatsApp</span>
              </button>

              <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5">
                {STORE_CONFIG.marketplaces.map((mp) => (
                  <a
                    key={mp.name}
                    href={mp.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center min-h-11 px-4 rounded-xl border border-[var(--color-border-subtle)] bg-white text-sm font-semibold text-[var(--color-ink-950)] hover:border-[var(--color-ink-950)] transition-colors"
                  >
                    {mp.name}
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex items-center justify-center gap-4">
            <img
              src="/images/scentplus/PNG%20NEW%20SIDE%2050ml.png"
              alt="Botol Scentplus Side Effect Wild 50ml"
              width="180"
              height="200"
              loading="lazy"
              className="h-32 sm:h-48 w-auto object-contain drop-shadow-[0_14px_18px_rgba(17,19,21,0.14)]"
            />
            <img
              src="/images/scentplus/DOMINANT%20WILD%2050ml.png"
              alt="Botol Scentplus Dominant Wild 50ml"
              width="180"
              height="200"
              loading="lazy"
              className="h-32 sm:h-48 w-auto object-contain drop-shadow-[0_14px_18px_rgba(17,19,21,0.14)]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
