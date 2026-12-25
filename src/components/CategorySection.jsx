import React from 'react';
import { ArrowRightIcon } from './Icons';

const CATEGORY_STYLES = {
  flagship: {
    bg: 'from-[#E6F4EE] to-[#F4FAF7]',
    halo: 'bg-[#C4E4D6]/65',
    badge: 'text-[#153E30]',
  },
  signature: {
    bg: 'from-[#E7F0F7] to-[#F3F7FB]',
    halo: 'bg-[#C3D8EA]/65',
    badge: 'text-[#1D3B55]',
  },
  night: {
    bg: 'from-[#EFEBF8] to-[#F7F5FC]',
    halo: 'bg-[#D5CAE9]/65',
    badge: 'text-[#3D2E63]',
  },
  'bc-series': {
    bg: 'from-[#F6F0E3] to-[#FBF8F2]',
    halo: 'bg-[#E6D7BA]/65',
    badge: 'text-[#5A4520]',
  },
  bundling: {
    bg: 'from-[#FBEFEF] to-[#FFF7F5]',
    halo: 'bg-[#F5C6C6]/65',
    badge: 'text-[#9B1C1C]',
  },
};

export default function CategorySection({
  categories,
  categoryCounts,
  activeCategory,
  onSelectCategory,
  onResetAll,
}) {
  return (
    <section id="kategori" className="py-5 sm:py-7">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-xl sm:text-2xl font-bold text-[var(--color-ink-950)]">
              Kategori Populer
            </h2>
          </div>
          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex items-center gap-2 min-h-11 pl-4 pr-1.5 py-1 rounded-full bg-[var(--color-ink-950)] text-white text-xs sm:text-sm font-semibold hover:bg-[var(--color-accent-900)] transition-colors shrink-0"
          >
            <span>{activeCategory === 'all' ? 'Lihat Semua' : 'Reset Kategori'}</span>
            <span className="w-7 h-7 rounded-full bg-white text-[var(--color-ink-950)] flex items-center justify-center">
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {categories.map((cat, idx) => {
            const isSelected = activeCategory === cat.id;
            const count = categoryCounts[cat.id] || 0;
            const style = CATEGORY_STYLES[cat.id] || CATEGORY_STYLES.flagship;
            const isOddLastOnMobile =
              categories.length % 2 === 1 && idx === categories.length - 1;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                aria-pressed={isSelected}
                className={`group relative overflow-hidden rounded-[22px] p-3.5 sm:p-5 text-left transition-all duration-300 border-2 bg-gradient-to-br ${style.bg} ${
                  isOddLastOnMobile ? 'col-span-2 md:col-span-1' : ''
                } ${
                  isSelected
                    ? 'border-[var(--color-ink-950)] shadow-[0_14px_28px_rgba(17,19,21,0.12)] -translate-y-1'
                    : 'border-transparent hover:border-black/15 hover:shadow-[0_12px_24px_rgba(17,19,21,0.08)] hover:-translate-y-1'
                }`}
              >
                {/* Top Row: Count Pill & Active Dot */}
                <div className="relative z-10 flex items-center justify-between gap-2 mb-2">
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/85 ${style.badge}`}
                  >
                    {count} Varian
                  </span>
                  {isSelected ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[var(--color-ink-950)]">
                      <span className="w-2 h-2 rounded-full bg-[var(--color-accent-900)]" />
                      Aktif
                    </span>
                  ) : (
                    <span className="w-7 h-7 rounded-full bg-white/80 text-[var(--color-ink-950)] flex items-center justify-center opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
                      <ArrowRightIcon className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>

                {/* Floating Bottle Stage with Studio Halo & Dynamic Shadow */}
                <div className="relative h-28 sm:h-32 flex flex-col items-center justify-center my-1">
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute w-24 h-24 rounded-full blur-xl transition-transform duration-500 group-hover:scale-125 ${style.halo}`}
                  />

                  <div
                    className="animate-cat-float relative z-10 flex items-center justify-center transition-transform duration-300 group-hover:-translate-y-2 group-hover:scale-110 group-hover:rotate-2"
                    style={{ animationDelay: `${idx * 0.65}s` }}
                  >
                    {cat.id === 'bundling' ? (
                      <div className="relative w-28 sm:w-32 h-24 sm:h-28 flex items-end justify-center">
                        <img
                          src="/images/scentplus/DOMINANT%20WILD%2035ml.png"
                          alt="Paket Bundling Dominant Wild"
                          width="90"
                          height="110"
                          loading="lazy"
                          className="w-[62px] sm:w-[70px] h-[82px] sm:h-[94px] object-contain -rotate-8 -mr-5 drop-shadow-[0_12px_14px_rgba(17,19,21,0.18)]"
                        />
                        <img
                          src="/images/scentplus/ELITE-50ml-v2.png"
                          alt="Paket Bundling Elite"
                          width="90"
                          height="110"
                          loading="lazy"
                          className="relative z-10 w-[64px] sm:w-[72px] h-[86px] sm:h-[98px] object-contain rotate-6 drop-shadow-[0_14px_16px_rgba(17,19,21,0.22)]"
                        />
                      </div>
                    ) : (
                      <img
                        src={cat.image}
                        alt={cat.alt}
                        width="110"
                        height="110"
                        loading="lazy"
                        className="w-22 h-24 sm:w-24 sm:h-28 object-contain drop-shadow-[0_14px_16px_rgba(17,19,21,0.18)]"
                      />
                    )}
                  </div>

                  <div
                    aria-hidden="true"
                    className="animate-cat-shadow w-14 h-2 rounded-full bg-black/25 blur-[3px] -mt-1"
                    style={{ animationDelay: `${idx * 0.65}s` }}
                  />
                </div>

                {/* Category Name & Subtitle */}
                <div className="relative z-10 mt-2">
                  <p className="font-[family-name:var(--font-display)] text-base font-extrabold text-[var(--color-ink-950)] leading-tight">
                    {cat.name}
                  </p>
                  <p className="text-xs text-[var(--color-ink-600)] mt-0.5 line-clamp-1">
                    {cat.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
