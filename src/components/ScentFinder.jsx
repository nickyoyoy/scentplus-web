import React, { useState, useMemo } from 'react';
import { PRODUCTS } from '../data/catalog';
import { formatRupiah } from '../config/store';
import { PlusIcon, ArrowRightIcon } from './Icons';
import { useEditorialPhoto } from '../lib/useEditorialPhoto';

const QUIZ_OPTIONS = {
  aroma: [
    {
      id: 'clean-fresh',
      title: 'Segar & Bersih',
      desc: 'Citrus, tea leaf & ozonic',
    },
    {
      id: 'sweet-vanilla',
      title: 'Manis & Hangat',
      desc: 'Vanilla bean, praline & rum',
    },
    {
      id: 'woody-oud',
      title: 'Kayu Gelap & Oud',
      desc: 'Smoky leather, amber & oud',
    },
    {
      id: 'floral-soft',
      title: 'Floral Mewah',
      desc: 'Rose, freesia, orange blossom & musk',
    },
  ],
  activity: [
    {
      id: 'office',
      title: 'Kerja Kantor 9-to-5',
      desc: 'Rapi, profesional & sopan di ruangan',
    },
    {
      id: 'date-night',
      title: 'Kencan & Date Night',
      desc: 'Manis, hangat & memikat dari dekat',
    },
    {
      id: 'formal-event',
      title: 'Acara Formal & Dinner',
      desc: 'Tegas, percaya diri & proyeksi kuat',
    },
    {
      id: 'casual-travel',
      title: 'Santai & Travelling',
      desc: 'Segar, serbaguna & tahan aktivitas luar',
    },
  ],
  environment: [
    { id: 'ac-indoor', label: 'Ruangan Ber-AC Dingin' },
    { id: 'outdoor-active', label: 'Outdoor / Mobilitas Tinggi' },
    { id: 'night-special', label: 'Malam Hari / Acara Khusus' },
  ],
};

export default function ScentFinder({ products = PRODUCTS, onAdd, onInspect }) {
  const [aroma, setAroma] = useState('clean-fresh');
  const [activity, setActivity] = useState('office');
  const [environment, setEnvironment] = useState('ac-indoor');

  const recommendations = useMemo(() => {
    const singleProducts = products.filter((p) => p.category !== 'bundling');
    const scored = singleProducts.map((product) => {
      let score = 0;
      const fam = product.scentFamily.toLowerCase();
      const occ = product.occasion.toLowerCase();
      const notes = [
        ...product.notes.top,
        ...product.notes.middle,
        ...product.notes.base,
      ]
        .join(' ')
        .toLowerCase();

      // 1. Match Aroma Profile
      if (aroma === 'clean-fresh') {
        if (product.id === '925-signature' || product.id === 'bc-925' || product.id === 'bc-place') score += 8;
        if (fam.includes('clean') || fam.includes('fresh') || fam.includes('ozonic')) score += 4;
        if (notes.includes('bergamot') || notes.includes('tea') || notes.includes('salt') || notes.includes('sage')) score += 2;
      } else if (aroma === 'sweet-vanilla') {
        if (product.id === 'staycation' || product.id === 'side-effect' || product.id === 'bc-wg' || product.id === 'fiore-the-lantis') score += 8;
        if (fam.includes('sweet') || fam.includes('vanilla') || fam.includes('boozy') || fam.includes('gourmand') || fam.includes('amber')) score += 4;
        if (notes.includes('vanilla') || notes.includes('praline') || notes.includes('rum') || notes.includes('cinnamon') || notes.includes('brown sugar')) score += 2;
      } else if (aroma === 'woody-oud') {
        if (product.id === 'dominant-wild' || product.id === 'dominant' || product.id === 'bc-505') score += 8;
        if (fam.includes('woody') || fam.includes('leather') || fam.includes('oud') || fam.includes('wild')) score += 4;
        if (notes.includes('oud') || notes.includes('leather') || notes.includes('saffron') || notes.includes('smoky') || notes.includes('pepper')) score += 2;
      } else if (aroma === 'floral-soft') {
        if (product.id === 'bc-love' || product.id === 'fiore-the-lantis' || product.id === 'staycation') score += 8;
        if (fam.includes('floral') || fam.includes('fruity') || fam.includes('sweet')) score += 4;
        if (
          notes.includes('rose') ||
          notes.includes('jasmine') ||
          notes.includes('pear') ||
          notes.includes('musk') ||
          notes.includes('freesia') ||
          notes.includes('gardenia') ||
          notes.includes('orange blossom') ||
          notes.includes('apricot')
        ) score += 2;
      }

      // 2. Match Daily Activity
      if (activity === 'office') {
        if (occ.includes('kerja') || occ.includes('9-to-5') || occ.includes('harian')) score += 4;
        if (product.id === '925-signature' || product.id === 'bc-925' || product.id === 'bc-place') score += 2;
      } else if (activity === 'date-night') {
        if (occ.includes('date') || occ.includes('kencan') || occ.includes('liburan')) score += 4;
        if (product.id === 'staycation' || product.id === 'side-effect' || product.id === 'bc-love' || product.id === 'fiore-the-lantis') score += 2;
      } else if (activity === 'formal-event') {
        if (occ.includes('formal') || occ.includes('malam') || occ.includes('eksklusif') || occ.includes('khusus') || occ.includes('spesial')) score += 4;
        if (product.id === 'dominant-wild' || product.id === 'dominant' || product.id === 'bc-wg' || product.id === 'bc-505') score += 2;
      } else if (activity === 'casual-travel') {
        if (occ.includes('travelling') || occ.includes('harian') || occ.includes('outdoor')) score += 4;
        if (product.id === 'bc-place' || product.id === 'staycation' || product.id === '925-signature' || product.id === 'fiore-the-lantis') score += 2;
      }

      // 3. Match Environment
      if (environment === 'ac-indoor') {
        if (product.sillage === 'Moderate' || product.sillage === 'Moderate - Strong') score += 2;
      } else if (environment === 'outdoor-active') {
        if (product.sillage.includes('Strong')) score += 2;
      } else if (environment === 'night-special') {
        if (product.longevity.includes('12')) score += 2;
      }

      return { product, score };
    });

    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map((item) => item.product);
  }, [products, aroma, activity, environment]);

  return (
    <section id="scent-finder" className="scroll-mt-32 py-6 sm:py-8">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-[24px] sm:rounded-[28px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-50)] p-4 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            {/* Left Quiz Controls: Aroma & Activity Focused */}
            <div className="lg:col-span-6 space-y-5">
              <div>
                <span className="inline-block text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-accent-900)] mb-1">
                  Interactive Fragrance Matcher
                </span>
                <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-[26px] font-bold text-[var(--color-ink-950)] leading-tight">
                  Temukan Karakter Aroma &amp; Aktivitas Anda
                </h2>
                <p className="text-sm text-[var(--color-ink-700)] mt-1.5 leading-relaxed">
                  Pilih aroma yang Anda sukai dan aktivitas harian yang paling sering Anda jalani untuk melihat varian Scentplus paling cocok.
                </p>
              </div>

              {/* 1. Aroma Notes Preference */}
              <div>
                <p className="text-xs font-bold text-[var(--color-ink-900)] mb-2">
                  1. Karakter aroma yang Anda cari?
                </p>
                <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
                  {QUIZ_OPTIONS.aroma.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAroma(opt.id)}
                      aria-pressed={aroma === opt.id}
                      className={`text-left p-3 rounded-2xl border transition-all ${
                        aroma === opt.id
                          ? 'bg-[var(--color-ink-950)] text-white border-[var(--color-ink-950)] shadow-xs'
                          : 'bg-white text-[var(--color-ink-900)] border-[var(--color-border-subtle)] hover:border-[var(--color-ink-950)]'
                      }`}
                    >
                      <p className="text-xs sm:text-sm font-bold leading-tight">
                        {opt.title}
                      </p>
                      <p
                        className={`text-[11px] mt-0.5 line-clamp-2 leading-snug ${
                          aroma === opt.id ? 'text-white/75' : 'text-[var(--color-ink-600)]'
                        }`}
                      >
                        {opt.desc}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Main Daily Activity */}
              <div>
                <p className="text-xs font-bold text-[var(--color-ink-900)] mb-2">
                  2. Aktivitas yang paling sering dijalani?
                </p>
                <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
                  {QUIZ_OPTIONS.activity.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setActivity(opt.id)}
                      aria-pressed={activity === opt.id}
                      className={`text-left p-3 rounded-2xl border transition-all ${
                        activity === opt.id
                          ? 'bg-[var(--color-ink-950)] text-white border-[var(--color-ink-950)] shadow-xs'
                          : 'bg-white text-[var(--color-ink-900)] border-[var(--color-border-subtle)] hover:border-[var(--color-ink-950)]'
                      }`}
                    >
                      <p className="text-xs sm:text-sm font-bold leading-tight">
                        {opt.title}
                      </p>
                      <p
                        className={`text-[11px] mt-0.5 line-clamp-2 leading-snug ${
                          activity === opt.id ? 'text-white/75' : 'text-[var(--color-ink-600)]'
                        }`}
                      >
                        {opt.desc}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. Environment Context */}
              <div>
                <p className="text-xs font-bold text-[var(--color-ink-900)] mb-2">
                  3. Suasana lingkungan beraktivitas?
                </p>
                <div className="flex flex-wrap gap-2">
                  {QUIZ_OPTIONS.environment.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setEnvironment(opt.id)}
                      aria-pressed={environment === opt.id}
                      className={`min-h-10 px-3.5 rounded-full text-xs sm:text-sm font-semibold border transition-all ${
                        environment === opt.id
                          ? 'bg-[var(--color-accent-900)] text-white border-[var(--color-accent-900)] shadow-xs'
                          : 'bg-white text-[var(--color-ink-700)] border-[var(--color-border-subtle)] hover:border-[var(--color-ink-950)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Recommended Results */}
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {recommendations.map((product) => (
                <ScentFinderCard
                  key={product.id}
                  product={product}
                  onAdd={onAdd}
                  onInspect={onInspect}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ScentFinderCard({ product, onAdd, onInspect }) {
  const defaultIdx = (() => {
    const fioreIdx = product.variants.findIndex((v) =>
      /50ml.*fiore signature/i.test(v.size)
    );
    return fioreIdx >= 0 ? fioreIdx : product.variants.length - 1;
  })();
  const [selectedIndex, setSelectedIndex] = useState(defaultIdx);
  const activeVariant = product.variants[selectedIndex] || product.variants[0];
  const activeImage = activeVariant.image || product.image;
  const { isEditorial: isEditorialPhoto, onLoad: onImageLoad } = useEditorialPhoto(activeImage);

  return (
    <div className="rounded-2xl bg-white border border-[var(--color-border-subtle)] p-4 flex flex-col justify-between shadow-2xs hover:shadow-xs transition-shadow">
      <div>
        <div
          className={`relative h-44 rounded-xl bg-[var(--color-surface-50)] overflow-hidden flex items-center justify-center mb-3 ${
            isEditorialPhoto ? 'p-0' : 'p-3'
          }`}
        >
          <img
            src={activeImage}
            alt={`${product.name} ${activeVariant.size}`}
            loading="lazy"
            onLoad={onImageLoad}
            className={
              isEditorialPhoto
                ? 'absolute inset-0 w-full h-full object-cover object-center'
                : 'h-full w-auto object-contain drop-shadow-[0_10px_14px_rgba(17,19,21,0.12)]'
            }
          />
        </div>
        <p className="text-[11px] font-semibold text-[var(--color-ink-600)]">
          {product.scentFamily} &middot; {product.longevity}
        </p>
        <h3 className="text-base font-bold text-[var(--color-ink-950)] mt-0.5">
          {product.name}
        </h3>
        <p className="text-xs text-[var(--color-ink-600)] mt-1 line-clamp-2 leading-relaxed">
          {product.description}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label={`Pilih ukuran ${product.name}`}>
          {product.variants.map((variant, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={variant.size}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                aria-pressed={isSelected}
                className={`min-h-9 sm:min-h-8 px-2.5 rounded-lg text-xs sm:text-[11px] font-semibold transition-colors border ${
                  isSelected
                    ? 'bg-[var(--color-ink-950)] text-white border-[var(--color-ink-950)]'
                    : 'bg-[var(--color-surface-50)] text-[var(--color-ink-700)] border-[var(--color-border-subtle)] hover:border-[var(--color-ink-950)]'
                }`}
              >
                {variant.size}
              </button>
            );
          })}
        </div>

        <p className="text-sm font-extrabold text-[var(--color-ink-950)] mt-2.5">
          {formatRupiah(activeVariant.price)}{' '}
          <span className="text-xs font-medium text-[var(--color-ink-600)]">
            / {activeVariant.size}
          </span>
        </p>
      </div>

      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={() => onAdd(product, activeVariant)}
          className="flex-1 min-h-10 px-3 rounded-xl bg-[var(--color-accent-900)] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[var(--color-accent-800)] active:scale-95 transition-all"
        >
          <PlusIcon className="w-3.5 h-3.5" />
          <span>Tambah</span>
        </button>
        <button
          type="button"
          onClick={() => onInspect(product, activeVariant)}
          className="min-h-10 px-3 rounded-xl border border-[var(--color-border-subtle)] text-xs font-semibold text-[var(--color-ink-950)] hover:border-[var(--color-ink-950)] inline-flex items-center gap-1 transition-colors"
        >
          <span>Notes</span>
          <ArrowRightIcon className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}
