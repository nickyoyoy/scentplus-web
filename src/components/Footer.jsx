import React from 'react';
import { STORE_CONFIG } from '../config/store';
import { InstagramIcon, TikTokIcon } from './Icons';

export default function Footer({ onOpenInfo, onSelectCategory }) {
  return (
    <footer className="mt-10 border-t border-[var(--color-border-subtle)] bg-[var(--color-surface-50)]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5">
            <a
              href="#beranda"
              className="inline-flex items-center gap-2.5 font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-tight text-[var(--color-ink-950)]"
            >
              <img
                src="/images/scentplus-logo-dark.png"
                alt="Logo Emblem Scentplus"
                width="28"
                height="28"
                className="w-7 h-7 object-contain"
              />
              <span>SCENTPLUS</span>
            </a>
            <p className="mt-2.5 text-sm text-[var(--color-ink-700)] leading-relaxed max-w-sm">
              {STORE_CONFIG.tagline} Pemesanan cepat via CS WhatsApp resmi dan official store marketplace.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {STORE_CONFIG.marketplaces.map((mp) => (
                <a
                  key={mp.name}
                  href={mp.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-3 py-1.5 rounded-lg bg-white border border-[var(--color-border-subtle)] text-xs font-semibold text-[var(--color-ink-900)] hover:border-[var(--color-ink-950)]"
                >
                  {mp.name}
                </a>
              ))}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              {STORE_CONFIG.socials.map((soc) => (
                <a
                  key={soc.name}
                  href={soc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[var(--color-border-subtle)] text-xs font-semibold text-[var(--color-ink-900)] hover:border-[var(--color-ink-950)] transition-colors"
                >
                  {soc.name === 'Instagram' ? (
                    <InstagramIcon className="w-3.5 h-3.5 text-pink-600" />
                  ) : (
                    <TikTokIcon className="w-3.5 h-3.5 text-[var(--color-ink-950)]" />
                  )}
                  <span>{soc.handle}</span>
                </a>
              ))}
            </div>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-sm font-bold text-[var(--color-ink-950)] mb-3">
              Koleksi
            </h3>
            <ul className="space-y-2 text-sm text-[var(--color-ink-700)]">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('flagship')}
                  className="hover:text-[var(--color-ink-950)]"
                >
                  Best Seller
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('signature')}
                  className="hover:text-[var(--color-ink-950)]"
                >
                  Signature &amp; Wild
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('night')}
                  className="hover:text-[var(--color-ink-950)]"
                >
                  Date &amp; Night
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('bc-series')}
                  className="hover:text-[var(--color-ink-950)]"
                >
                  BC Series 50ml
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-sm font-bold text-[var(--color-ink-950)] mb-3">
              Informasi
            </h3>
            <ul className="space-y-2 text-sm text-[var(--color-ink-700)]">
              <li>
                <a href="#scent-finder" className="hover:text-[var(--color-ink-950)]">
                  Scent Finder
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('tentang')}
                  className="hover:text-[var(--color-ink-950)]"
                >
                  Tentang Scentplus
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('faq')}
                  className="hover:text-[var(--color-ink-950)]"
                >
                  FAQ &amp; Garansi
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('bantuan')}
                  className="hover:text-[var(--color-ink-950)]"
                >
                  Kontak CS
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('privasi')}
                  className="hover:text-[var(--color-ink-950)]"
                >
                  Kebijakan Privasi
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-sm font-bold text-[var(--color-ink-950)] mb-3">
              Kontak & Alamat Resmi
            </h3>
            <address className="not-italic space-y-2 text-sm text-[var(--color-ink-700)]">
              <p className="text-xs leading-relaxed text-[var(--color-ink-600)]">
                {STORE_CONFIG.address}
              </p>
              <p>WhatsApp: {STORE_CONFIG.whatsappCsDisplay}</p>
              <p>
                <a
                  href={`mailto:${STORE_CONFIG.email}`}
                  className="hover:text-[var(--color-ink-950)] underline-offset-2 hover:underline"
                >
                  {STORE_CONFIG.email}
                </a>
              </p>
              <p className="text-xs">{STORE_CONFIG.csHours}</p>
              <div className="pt-1.5 flex flex-wrap items-center gap-2.5 text-xs">
                <a
                  href="https://www.instagram.com/scentplusofficial/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[var(--color-ink-700)] hover:text-pink-600 transition-colors"
                >
                  <InstagramIcon className="w-3.5 h-3.5 text-pink-600" />
                  <span>@scentplusofficial</span>
                </a>
                <span className="text-[var(--color-border-subtle)]">&bull;</span>
                <a
                  href="https://www.tiktok.com/@scentplus"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[var(--color-ink-700)] hover:text-[var(--color-ink-950)] transition-colors"
                >
                  <TikTokIcon className="w-3.5 h-3.5 text-[var(--color-ink-950)]" />
                  <span>@scentplus</span>
                </a>
              </div>
            </address>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[var(--color-border-subtle)] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--color-ink-600)]">
          <p>Hak cipta &copy; {new Date().getFullYear()} SCENTPLUS Indonesia. Seluruh hak dilindungi.</p>
          <button
            type="button"
            onClick={() => onOpenInfo('faq')}
            className="hover:text-[var(--color-ink-950)]"
          >
            Garansi Pengiriman &amp; Keaslian Produk
          </button>
        </div>
      </div>
    </footer>
  );
}
