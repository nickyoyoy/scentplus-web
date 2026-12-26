import React, { useState } from 'react';
import { WhatsAppIcon } from './Icons';
import { STORE_CONFIG } from '../config/store';

export function BrandTrustSection({ storeSettings = STORE_CONFIG }) {
  const waNumber = storeSettings?.whatsappCsNumber || STORE_CONFIG.whatsappCsNumber;
  const waDisplay = storeSettings?.whatsappCsDisplay || STORE_CONFIG.whatsappCsDisplay;
  const csHours = storeSettings?.csHours || STORE_CONFIG.csHours;
  const address = storeSettings?.address || STORE_CONFIG.address;
  const marketplaces =
    Array.isArray(storeSettings?.marketplaces) && storeSettings.marketplaces.length > 0
      ? storeSettings.marketplaces
      : STORE_CONFIG.marketplaces;
  const socials =
    Array.isArray(storeSettings?.socials) && storeSettings.socials.length > 0
      ? storeSettings.socials
      : STORE_CONFIG.socials;

  const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    'Halo CS SCENTPLUS, saya ingin tanya rekomendasi parfum yang cocok untuk saya.'
  )}`;

  return (
    <section
      id="tentang-kami"
      aria-labelledby="judul-profil-brand"
      className="scroll-mt-32 mt-6 sm:mt-8 bg-[#F6F5F1] border-y border-[var(--color-border-subtle)] py-10 sm:py-14"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          {/* Left Column: Brand Story, Active CS Hours, Office Address & Official Channels */}
          <div className="lg:col-span-5">
            <p className="text-xs font-bold text-[var(--color-accent-900)]">
              Tentang SCENTPLUS
            </p>
            <h2
              id="judul-profil-brand"
              className="mt-2 font-[family-name:var(--font-display)] text-[26px] sm:text-[32px] font-extrabold text-[var(--color-ink-950)] leading-[1.18] tracking-[-0.02em]"
            >
              Parfum tahan lama yang nyaman dipakai harian dan aman untuk seluruh keluarga
            </h2>
            <p className="mt-3.5 text-sm sm:text-[15px] leading-[1.7] text-[var(--color-ink-700)]">
              SCENTPLUS adalah brand parfum asal Cirebon dengan konsentrasi Extrait de Parfum yang rata-rata bertahan 8 hingga 12 jam. Kami meracik aroma yang rapi di ruangan, pas untuk kerja kantor, aktivitas luar, acara keluarga, hingga hadiah.
            </p>

            <dl className="mt-6 py-4 border-y border-[var(--color-border-subtle)] space-y-3.5">
              <div>
                <dt className="text-xs font-bold text-[var(--color-ink-950)]">
                  CS WhatsApp Aktif Setiap Hari
                </dt>
                <dd className="mt-0.5 text-[13.5px] leading-relaxed text-[var(--color-ink-700)]">
                  {csHours} di {waDisplay} (konsultasi aroma &amp; pemesanan)
                </dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-[var(--color-ink-950)]">
                  Kantor &amp; Toko Resmi
                </dt>
                <dd className="mt-0.5 text-[13.5px] leading-relaxed text-[var(--color-ink-700)]">
                  {address}
                </dd>
              </div>
            </dl>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-11 px-5 rounded-xl bg-[#15803D] text-white text-sm font-bold hover:bg-[#166534] transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>Tanya CS WhatsApp</span>
              </a>

              <div
                aria-label="Kanal resmi SCENTPLUS"
                className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] font-semibold text-[var(--color-ink-900)]"
              >
                {marketplaces.map((mp) => (
                  <a
                    key={mp.name}
                    href={mp.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center min-h-11 underline decoration-[#C5CCD2] underline-offset-4 hover:text-[var(--color-accent-900)] hover:decoration-[var(--color-accent-900)] transition-colors"
                  >
                    {mp.name}
                  </a>
                ))}
                {socials.map((soc) => (
                  <a
                    key={soc.name}
                    href={soc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center min-h-11 underline decoration-[#C5CCD2] underline-offset-4 hover:text-[var(--color-accent-900)] hover:decoration-[var(--color-accent-900)] transition-colors"
                  >
                    {soc.handle}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: 1 Featured Direct-CS Commitment + 3 Numbered Hairline Guarantees */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl bg-white border border-[var(--color-border-subtle)] p-5 sm:p-6 mb-2.5">
              <span className="inline-block text-[11px] font-bold text-[var(--color-accent-900)] mb-1.5">
                Keunggulan Pesan Langsung
              </span>
              <h3 className="text-lg font-extrabold text-[var(--color-ink-950)] leading-snug">
                Harga lebih hemat langsung lewat CS WhatsApp
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-700)]">
                Saat memesan langsung ke CS WhatsApp resmi, Anda terbebas dari biaya admin tambahan marketplace. Anda juga bisa konsultasi karakter aroma terlebih dahulu sampai benar-benar yakin sebelum membayar.
              </p>
            </div>

            <ul className="divide-y divide-[var(--color-border-subtle)]">
              <li className="grid grid-cols-[2rem_1fr] gap-3 py-4 px-1 items-start">
                <span
                  aria-hidden="true"
                  className="font-[family-name:var(--font-display)] text-[13px] font-bold text-[var(--color-ink-600)] pt-0.5"
                >
                  01
                </span>
                <div>
                  <h3 className="text-[15px] font-bold text-[var(--color-ink-950)] leading-snug">
                    Produk resmi langsung dari tim SCENTPLUS
                  </h3>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-[var(--color-ink-700)]">
                    Semua pesanan dari situs ini dikemas dan dikirim langsung oleh tim resmi kami di Cirebon, bukan perantara anonim.
                  </p>
                </div>
              </li>

              <li className="grid grid-cols-[2rem_1fr] gap-3 py-4 px-1 items-start">
                <span
                  aria-hidden="true"
                  className="font-[family-name:var(--font-display)] text-[13px] font-bold text-[var(--color-ink-600)] pt-0.5"
                >
                  02
                </span>
                <div>
                  <h3 className="text-[15px] font-bold text-[var(--color-ink-950)] leading-snug">
                    Garansi botol pecah atau bocor saat pengiriman
                  </h3>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-[var(--color-ink-700)]">
                    Kirim video unboxing dari paket masih tersegel ke CS WhatsApp maksimal 24 jam setelah barang diterima, kami kirim pengganti tanpa biaya tambahan.
                  </p>
                </div>
              </li>

              <li className="grid grid-cols-[2rem_1fr] gap-3 pt-4 pb-1 px-1 items-start">
                <span
                  aria-hidden="true"
                  className="font-[family-name:var(--font-display)] text-[13px] font-bold text-[var(--color-ink-600)] pt-0.5"
                >
                  03
                </span>
                <div>
                  <h3 className="text-[15px] font-bold text-[var(--color-ink-950)] leading-snug">
                    Ramah untuk semua kalangan dan cocok untuk kado
                  </h3>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-[var(--color-ink-700)]">
                    Pilihan aroma mulai dari yang bersih dan lembut hingga maskulin hangat. Website ini juga aman dibuka bersama keluarga.
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FaqSection({ storeSettings = STORE_CONFIG, onOpenSampleClaim }) {
  const [openIndex, setOpenIndex] = useState(0);
  const waNumber = storeSettings?.whatsappCsNumber || STORE_CONFIG.whatsappCsNumber;
  const waHelpUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    'Halo CS SCENTPLUS, saya ada pertanyaan seputar parfum Scentplus.'
  )}`;

  const faqItems = [
    {
      id: 'resmi-aman',
      question: 'Apakah produk SCENTPLUS di website ini resmi dan aman dipakai?',
      answer: (
        <>
          Ya. Situs ini dikelola langsung oleh tim resmi SCENTPLUS di Cirebon. Semua varian diracik sebagai Extrait de Parfum untuk pemakaian harian, kerja, maupun acara keluarga, dan seluruh katalog kami aman diakses berbagai usia.
        </>
      ),
    },
    {
      id: 'wa-vs-marketplace',
      question: 'Apa bedanya pesan lewat CS WhatsApp dibanding Shopee atau TikTok Shop?',
      answer: (
        <>
          Pesan lewat CS WhatsApp lebih hemat karena tidak terkena potongan biaya admin marketplace, dan Anda bebas bertanya rekomendasi dulu sebelum memesan. Bila lebih nyaman berbelanja lewat aplikasi marketplace, toko resmi kami di Shopee dan TikTok Shop juga tersedia.
        </>
      ),
    },
    {
      id: 'ketahanan-aroma',
      question: 'Berapa lama ketahanan aroma Extrait de Parfum SCENTPLUS?',
      answer: (
        <>
          Rata-rata bertahan 8 hingga 12 jam di kulit, dan lebih lama lagi jika menempel pada serat pakaian, tergantung suhu ruangan dan aktivitas harian.
        </>
      ),
    },
    {
      id: 'pilih-varian',
      question: 'Kalau belum pernah mencium aromanya langsung, bagaimana cara menentukan varian yang pas?',
      answer: (
        <>
          Gunakan fitur{' '}
          <a
            href="#scent-finder"
            className="font-bold text-[var(--color-accent-900)] underline underline-offset-3 hover:text-[var(--color-ink-950)]"
          >
            Scent Finder
          </a>{' '}
          di halaman ini untuk melihat varian yang paling sesuai dengan selera dan kegiatan Anda. Anda juga bisa{' '}
          <button
            type="button"
            onClick={onOpenSampleClaim}
            className="inline font-bold text-[#15803D] underline underline-offset-3 hover:text-[#166534]"
          >
            klaim Free Vial 5ml
          </button>{' '}
          atau bertanya langsung ke CS WhatsApp kami agar dibantu memilih sebelum memesan botol penuh.
        </>
      ),
    },
    {
      id: 'garansi-pecah',
      question: 'Bagaimana kalau botol pecah atau bocor saat sampai?',
      answer: (
        <>
          Rekam video unboxing sejak paket belum dibuka, lalu kirim ke CS WhatsApp maksimal 24 jam setelah paket diterima. Kami akan mengirim botol pengganti tanpa biaya tambahan.
        </>
      ),
    },
  ];

  return (
    <section
      id="faq"
      aria-labelledby="judul-faq"
      className="scroll-mt-32 bg-white py-10 sm:py-14"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-[820px]">
          <p className="text-xs font-bold text-[var(--color-accent-900)]">
            Pertanyaan Umum
          </p>
          <h2
            id="judul-faq"
            className="mt-1.5 font-[family-name:var(--font-display)] text-2xl sm:text-[28px] font-extrabold text-[var(--color-ink-950)] leading-tight tracking-[-0.02em]"
          >
            Hal yang sering ditanyakan sebelum pesan
          </h2>
          <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[var(--color-ink-700)]">
            Lima jawaban singkat soal keaslian produk, pemesanan lewat WhatsApp, cara memilih aroma, dan garansi pengiriman.
          </p>

          <div className="mt-6 border-t border-[var(--color-border-subtle)] divide-y divide-[var(--color-border-subtle)]">
            {faqItems.map((item, idx) => {
              const isOpen = openIndex === idx;
              const btnId = `faq-btn-${item.id}`;
              const panelId = `faq-panel-${item.id}`;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    id={btnId}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex((prev) => (prev === idx ? -1 : idx))}
                    className="w-full min-h-14 py-4 sm:py-[18px] flex items-center justify-between gap-4 text-left text-[15px] sm:text-base font-bold text-[var(--color-ink-950)] hover:text-[var(--color-accent-900)] transition-colors"
                  >
                    <span className="leading-snug">{item.question}</span>
                    <span
                      aria-hidden="true"
                      className={`w-7 h-7 rounded-lg flex items-center justify-center text-base font-bold shrink-0 transition-colors ${
                        isOpen
                          ? 'bg-[var(--color-accent-900)] text-white'
                          : 'bg-[var(--color-surface-100)] text-[var(--color-ink-900)]'
                      }`}
                    >
                      {isOpen ? '-' : '+'}
                    </span>
                  </button>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={btnId}
                    hidden={!isOpen}
                    className="pb-4 sm:pb-5 pr-6 sm:pr-11 text-sm leading-[1.7] text-[var(--color-ink-700)]"
                  >
                    {item.answer}
                  </div>
                </div>
              );
            })}
          </div>

          <p className="mt-5 text-sm text-[var(--color-ink-700)]">
            Ada pertanyaan lain di luar daftar ini?{' '}
            <a
              href={waHelpUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-[#15803D] underline underline-offset-3 hover:text-[#166534]"
            >
              Langsung chat CS WhatsApp kami
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
