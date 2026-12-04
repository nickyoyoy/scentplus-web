import React, { useState, useMemo } from 'react';
import { CloseIcon, WhatsAppIcon } from './Icons';
import { STORE_CONFIG } from '../config/store';
import { recordSampleClaim } from '../lib/storeRepository';

export default function SampleClaimModal({
  isOpen,
  onClose,
  products = [],
  storeSettings = STORE_CONFIG,
  onSuccessToast,
}) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [socialHandle, setSocialHandle] = useState('');
  const [preferredScent, setPreferredScent] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);

  const singleScents = useMemo(
    () => products.filter((p) => p.category !== 'bundling' && p.isActive !== false),
    [products]
  );

  if (!isOpen) return null;

  const handleClose = () => {
    setError('');
    setSubmittedData(null);
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanName = fullName.trim();
    const cleanPhone = phone.replace(/[^\d+]/g, '').trim();
    const cleanSocial = socialHandle.trim();

    if (cleanName.length < 2) {
      setError('Mohon isi nama lengkap kamu.');
      return;
    }
    if (cleanPhone.length < 9) {
      setError('Mohon isi nomor telepon / WhatsApp yang aktif.');
      return;
    }
    if (cleanSocial.length < 2) {
      setError('Mohon isi nama atau username media sosial kamu.');
      return;
    }

    setSubmitting(true);
    try {
      const saved = await recordSampleClaim({
        fullName: cleanName,
        phone: cleanPhone,
        socialHandle: cleanSocial,
        preferredScent: preferredScent || 'Rekomendasi Best Seller',
      });
      setSubmittedData(saved);
      setFullName('');
      setPhone('');
      setSocialHandle('');
      setPreferredScent('');
      onSuccessToast?.('Data klaim Free Vial 5ml berhasil dikirim!');
    } catch {
      setError('Terjadi kendala saat menyimpan data. Silakan coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  const waNumber = storeSettings?.whatsappCsNumber || STORE_CONFIG.whatsappCsNumber;
  const waConfirmUrl = submittedData
    ? `https://wa.me/${waNumber}?text=${encodeURIComponent(
        `Halo CS SCENTPLUS, saya sudah mengisi form klaim Free Vial 5ml:\n• Nama: ${submittedData.full_name}\n• No. HP: ${submittedData.phone}\n• Sosmed: ${submittedData.social_handle}\n• Pilihan Aroma: ${submittedData.preferred_scent}`
      )}`
    : '#';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sample-claim-title"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white border border-[var(--color-border-subtle)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#153E30] text-white px-5 py-4 flex items-start justify-between gap-3">
          <div>
            <span className="inline-block text-[10px] font-bold uppercase tracking-wider bg-white/15 px-2.5 py-0.5 rounded-full mb-1.5">
              Promo Spesial SCENTPLUS
            </span>
            <h2
              id="sample-claim-title"
              className="font-[family-name:var(--font-display)] text-lg sm:text-xl font-bold leading-snug"
            >
              Klaim Free Vial 5ml
            </h2>
            <p className="text-xs text-white/80 mt-0.5">
              Isi data singkat di bawah ini untuk mendapatkan sampel parfum 5ml gratis.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup form klaim"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0 transition-colors"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5">
          {submittedData ? (
            <div className="space-y-4 text-center py-2">
              <div className="w-12 h-12 rounded-full bg-[#EAF5F0] text-[#153E30] mx-auto flex items-center justify-center text-xl font-bold">
                ✓
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[var(--color-ink-950)]">
                  Klaim Free Vial 5ml Tercatat!
                </h3>
                <p className="text-xs sm:text-sm text-[var(--color-ink-600)] mt-1">
                  Terima kasih, data kamu sudah masuk ke sistem kami.
                </p>
              </div>

              <div className="rounded-xl bg-[var(--color-surface-50)] border border-[var(--color-border-subtle)] p-3.5 text-left text-xs space-y-1.5">
                <div className="flex justify-between gap-2">
                  <span className="text-[var(--color-ink-600)]">Nama Lengkap</span>
                  <span className="font-bold text-[var(--color-ink-950)] text-right">{submittedData.full_name}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[var(--color-ink-600)]">No. Telepon</span>
                  <span className="font-bold text-[var(--color-ink-950)] text-right">{submittedData.phone}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[var(--color-ink-600)]">Username Sosmed</span>
                  <span className="font-bold text-[var(--color-ink-950)] text-right">{submittedData.social_handle}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[var(--color-ink-600)]">Pilihan Aroma</span>
                  <span className="font-bold text-[var(--color-ink-950)] text-right">{submittedData.preferred_scent}</span>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <a
                  href={waConfirmUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-11 rounded-xl bg-[#15803D] text-white text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-[#166534] transition-colors"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>Konfirmasi ke CS WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full min-h-10 rounded-xl border border-[var(--color-border-subtle)] text-xs font-semibold text-[var(--color-ink-700)] hover:bg-[var(--color-surface-50)] transition-colors"
                >
                  Tutup
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-[var(--color-ink-900)] mb-1">
                  Nama Lengkap <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Contoh: Budi Santoso"
                  className="w-full h-11 px-3.5 rounded-xl border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink-950)] focus:outline-none focus:border-[var(--color-ink-950)]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--color-ink-900)] mb-1">
                  Nomor Telepon / WhatsApp <span className="text-red-600">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Contoh: 081234567890"
                  className="w-full h-11 px-3.5 rounded-xl border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink-950)] focus:outline-none focus:border-[var(--color-ink-950)]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--color-ink-900)] mb-1">
                  Nama / Username Sosmed <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={socialHandle}
                  onChange={(e) => setSocialHandle(e.target.value)}
                  placeholder="Contoh: @username_ig / @tiktok"
                  className="w-full h-11 px-3.5 rounded-xl border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink-950)] focus:outline-none focus:border-[var(--color-ink-950)]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--color-ink-900)] mb-1">
                  Pilihan Aroma yang Ingin Dicoba <span className="text-[var(--color-ink-600)] font-normal">(Opsional)</span>
                </label>
                <select
                  value={preferredScent}
                  onChange={(e) => setPreferredScent(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-[var(--color-border-subtle)] bg-white text-sm text-[var(--color-ink-950)] focus:outline-none focus:border-[var(--color-ink-950)]"
                >
                  <option value="">Rekomendasi Best Seller</option>
                  {singleScents.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              {error && (
                <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-11 rounded-xl bg-[#153E30] text-white text-sm font-bold hover:bg-[#1B4D3C] disabled:opacity-60 transition-colors"
              >
                {submitting ? 'Mengirim Data...' : 'Klaim Free Vial 5ml Sekarang'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
