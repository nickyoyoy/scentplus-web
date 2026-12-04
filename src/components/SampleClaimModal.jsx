import React, { useState } from 'react';
import { CloseIcon, WhatsAppIcon } from './Icons';
import { STORE_CONFIG } from '../config/store';
import { recordSampleClaim } from '../lib/storeRepository';

export default function SampleClaimModal({
  isOpen,
  onClose,
  storeSettings = STORE_CONFIG,
  onSuccessToast,
}) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [socialPlatform, setSocialPlatform] = useState('');
  const [socialHandle, setSocialHandle] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);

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
    if (!socialPlatform) {
      setError('Pilih salah satu platform sosmed (TikTok, Instagram, atau Facebook).');
      return;
    }
    if (cleanSocial.length < 2) {
      setError('Mohon isi username media sosial kamu.');
      return;
    }

    const formattedSocial = `${socialPlatform}: ${cleanSocial}`;

    const waNumber = storeSettings?.whatsappCsNumber || STORE_CONFIG.whatsappCsNumber;
    const waConfirmUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(
      `Halo CS SCENTPLUS, saya ingin klaim Free Vial 5ml:\n• Nama: ${cleanName}\n• No. HP: ${cleanPhone}\n• Sosmed: ${formattedSocial}\n• Vial 5ml: Random sesuai stok`
    )}`;

    // Open WhatsApp synchronously inside user gesture so mobile browsers don't block it
    window.open(waConfirmUrl, '_blank', 'noopener,noreferrer');

    setSubmitting(true);
    try {
      const saved = await recordSampleClaim({
        fullName: cleanName,
        phone: cleanPhone,
        socialHandle: formattedSocial,
        preferredScent: 'Random (Sesuai Stok)',
      });
      setSubmittedData(saved);
      setFullName('');
      setPhone('');
      setSocialPlatform('');
      setSocialHandle('');
      onSuccessToast?.('Data tercatat! Mengarahkan ke CS WhatsApp...');
    } catch {
      setError('Terjadi kendala saat menyimpan data. Silakan coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  const waNumber = storeSettings?.whatsappCsNumber || STORE_CONFIG.whatsappCsNumber;
  const waConfirmUrl = submittedData
    ? `https://wa.me/${waNumber}?text=${encodeURIComponent(
        `Halo CS SCENTPLUS, saya sudah mengisi form klaim Free Vial 5ml:\n• Nama: ${submittedData.full_name}\n• No. HP: ${submittedData.phone}\n• Sosmed: ${submittedData.social_handle}\n• Vial 5ml: Random sesuai stok`
      )}`
    : '#';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sample-claim-title"
      onClick={handleClose}
    >
      <div
        className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl bg-white border border-[var(--color-border-subtle)] shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Editorial Modal Header */}
        <div className="px-5 py-4 border-b border-[var(--color-border-subtle)] flex items-start justify-between gap-3">
          <div>
            <h2
              id="sample-claim-title"
              className="font-[family-name:var(--font-display)] text-lg sm:text-xl font-bold text-[var(--color-ink-950)] leading-snug"
            >
              Klaim Free Vial 5ml
            </h2>
            <p className="text-xs text-[var(--color-ink-600)] mt-0.5">
              Lengkapi data berikut untuk mendapatkan sampel gratis 5ml.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup form klaim"
            className="w-9 h-9 rounded-full border border-[var(--color-border-subtle)] text-[var(--color-ink-700)] hover:bg-[var(--color-surface-50)] flex items-center justify-center shrink-0 transition-colors"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5">
          {submittedData ? (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-[var(--color-ink-950)]">
                  Klaim Free Vial 5ml Diterima
                </h3>
                <p className="text-xs sm:text-sm text-[var(--color-ink-600)] mt-1">
                  Data kamu sudah tercatat. Varian vial 5ml akan dikirim secara acak sesuai ketersediaan stok.
                </p>
              </div>

              <div className="rounded-xl bg-[var(--color-surface-50)] border border-[var(--color-border-subtle)] p-3.5 text-xs space-y-2">
                <div className="flex justify-between gap-2">
                  <span className="text-[var(--color-ink-600)]">Nama Lengkap</span>
                  <span className="font-semibold text-[var(--color-ink-950)] text-right">{submittedData.full_name}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[var(--color-ink-600)]">No. Telepon</span>
                  <span className="font-semibold text-[var(--color-ink-950)] text-right">{submittedData.phone}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[var(--color-ink-600)]">Username Sosmed</span>
                  <span className="font-semibold text-[var(--color-ink-950)] text-right">{submittedData.social_handle}</span>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <a
                  href={waConfirmUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-11 rounded-xl bg-[#15803D] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#166534] transition-colors"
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
                <label className="block text-xs font-semibold text-[var(--color-ink-900)] mb-1">
                  Nama Lengkap <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nama penerima"
                  className="w-full h-11 px-3.5 rounded-xl border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink-950)] focus:outline-none focus:border-[var(--color-ink-950)]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--color-ink-900)] mb-1">
                  Nomor Telepon / WhatsApp <span className="text-red-600">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0812xxxxxxxx"
                  className="w-full h-11 px-3.5 rounded-xl border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink-950)] focus:outline-none focus:border-[var(--color-ink-950)]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--color-ink-900)] mb-1.5">
                  Username Sosmed (Pilih 1 platform) <span className="text-red-600">*</span>
                </label>
                <div className="grid grid-cols-3 gap-2 mb-2" role="group" aria-label="Pilih platform media sosial">
                  {['TikTok', 'Instagram', 'Facebook'].map((platform) => {
                    const active = socialPlatform === platform;
                    return (
                      <button
                        key={platform}
                        type="button"
                        onClick={() => setSocialPlatform(platform)}
                        aria-pressed={active}
                        className={`h-9 rounded-lg text-xs font-semibold border transition-colors ${
                          active
                            ? 'bg-[var(--color-ink-950)] text-white border-[var(--color-ink-950)]'
                            : 'bg-[var(--color-surface-50)] text-[var(--color-ink-700)] border-[var(--color-border-subtle)] hover:border-[var(--color-ink-950)]'
                        }`}
                      >
                        {platform}
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  required
                  value={socialHandle}
                  onChange={(e) => setSocialHandle(e.target.value)}
                  placeholder={socialPlatform ? `@username ${socialPlatform}` : '@username (pilih platform di atas)'}
                  className="w-full h-11 px-3.5 rounded-xl border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink-950)] focus:outline-none focus:border-[var(--color-ink-950)]"
                />
              </div>

              <p className="text-[11px] text-[var(--color-ink-600)] bg-[var(--color-surface-50)] border border-[var(--color-border-subtle)] rounded-xl px-3 py-2.5 leading-relaxed">
                Varian vial 5ml dikirim secara acak sesuai ketersediaan stok.
              </p>

              {error && (
                <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-11 rounded-xl bg-[var(--color-ink-950)] text-white text-sm font-semibold hover:bg-[var(--color-accent-900)] disabled:opacity-60 transition-colors"
              >
                {submitting ? 'Mengirim Data...' : 'Kirim & Klaim Free Vial 5ml'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
