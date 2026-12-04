import React, { useState, useEffect } from 'react';
import { CATEGORIES } from '../data/catalog';
import { AVAILABLE_BOTTLE_IMAGES, uploadProductImage } from '../lib/storeRepository';
import { CloseIcon, PlusIcon, TrashIcon } from '../components/Icons';

function slugifyId(text) {
  return (text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `produk-${Date.now()}`;
}

export default function ProductEditorModal({ product, accessToken, onClose, onSave, saving }) {
  const isNew = !product?.id;

  const [form, setForm] = useState({
    id: product?.id || '',
    name: product?.name || '',
    line: product?.line || 'Extrait de Parfum',
    gender: product?.gender || 'Unisex',
    category: product?.category || 'flagship',
    scentFamily: product?.scentFamily || '',
    occasion: product?.occasion || '',
    longevity: product?.longevity || '8 - 12 Jam',
    sillage: product?.sillage || 'Strong',
    description: product?.description || '',
    topNotes: (product?.notes?.top || []).join(', '),
    middleNotes: (product?.notes?.middle || []).join(', '),
    baseNotes: (product?.notes?.base || []).join(', '),
    image: product?.image || AVAILABLE_BOTTLE_IMAGES[0].url,
    shopeeUrl: product?.shopeeUrl || '',
    tiktokUrl: product?.tiktokUrl || '',
    isActive: product?.isActive !== false,
    stockStatus: product?.stockStatus || 'available',
    variants:
      product?.variants && product.variants.length > 0
        ? product.variants.map((v) => ({ ...v }))
        : [
            { size: '50ml', price: 219000, image: AVAILABLE_BOTTLE_IMAGES[0].url },
            { size: '100ml', price: 329000, image: AVAILABLE_BOTTLE_IMAGES[1].url },
          ],
  });

  const [error, setError] = useState('');
  const [uploadingTarget, setUploadingTarget] = useState(null);

  const handleUploadFile = async (file, target) => {
    if (!file) return;
    setError('');
    setUploadingTarget(target);
    try {
      const publicUrl = await uploadProductImage(file, accessToken);
      if (target === 'main') {
        setForm((p) => ({ ...p, image: publicUrl }));
      } else {
        updateVariant(target, 'image', publicUrl);
      }
    } catch (err) {
      setError(err.message || 'Gagal mengunggah foto.');
    } finally {
      setUploadingTarget(null);
    }
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const updateVariant = (idx, field, value) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.map((v, i) =>
        i === idx ? { ...v, [field]: field === 'price' ? Number(value) || 0 : value } : v
      ),
    }));
  };

  const addVariant = () => {
    setForm((prev) => ({
      ...prev,
      variants: [
        ...prev.variants,
        { size: '100ml', price: 329000, image: prev.image },
      ],
    }));
  };

  const removeVariant = (idx) => {
    if (form.variants.length <= 1) return;
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== idx),
    }));
  };

  const parseNotes = (str) =>
    str
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim()) {
      setError('Nama produk wajib diisi.');
      return;
    }
    if (form.variants.some((v) => !v.size.trim() || v.price <= 0)) {
      setError('Setiap varian harus memiliki ukuran dan harga lebih dari 0.');
      return;
    }

    const payload = {
      id: isNew ? slugifyId(form.id || form.name) : form.id,
      name: form.name.trim(),
      line: form.line.trim() || 'Extrait de Parfum',
      gender: form.gender,
      category: form.category,
      scentFamily: form.scentFamily.trim(),
      occasion: form.occasion.trim(),
      longevity: form.longevity.trim(),
      sillage: form.sillage.trim(),
      description: form.description.trim(),
      notes: {
        top: parseNotes(form.topNotes),
        middle: parseNotes(form.middleNotes),
        base: parseNotes(form.baseNotes),
      },
      image: form.image.trim() || form.variants[0].image,
      shopeeUrl: form.shopeeUrl.trim(),
      tiktokUrl: form.tiktokUrl.trim(),
      variants: form.variants.map((v) => ({
        size: v.size.trim(),
        price: Number(v.price) || 0,
        ...(Number(v.originalPrice) > 0 ? { originalPrice: Number(v.originalPrice) } : {}),
        image: (v.image || '').trim() || form.image.trim(),
      })),
      sections: product?.sections || ['featured'],
      isActive: form.isActive,
      stockStatus: form.stockStatus,
      sortOrder: product?.sortOrder,
    };

    try {
      await onSave(payload);
    } catch (err) {
      setError(err.message || 'Gagal menyimpan produk.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="judul-editor-produk"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-3xl max-h-[92dvh] overflow-y-auto rounded-2xl bg-white border border-[var(--color-border-subtle)] shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 sm:px-6 py-4 bg-white border-b border-[var(--color-border-subtle)]">
          <div>
            <p className="text-xs font-semibold text-[var(--color-accent-900)]">
              {isNew ? 'Tambah Varian Baru' : `Edit Produk: ${product.id}`}
            </p>
            <h2 id="judul-editor-produk" className="font-[family-name:var(--font-display)] text-lg sm:text-xl font-bold text-[var(--color-ink-950)]">
              {isNew ? 'Produk Katalog Baru' : product.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup editor produk"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-[var(--color-ink-700)] hover:bg-[var(--color-surface-100)]"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
          {error && (
            <div role="alert" className="p-3.5 rounded-xl bg-[#FBEFEF] border border-[#F5C6C6] text-[#9B1C1C] text-xs font-semibold">
              {error}
            </div>
          )}

          {/* Basic Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[var(--color-ink-900)] mb-1.5">
                Nama Produk *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Contoh: Dominant Wild"
                className="w-full h-11 px-3.5 rounded-xl border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink-950)]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--color-ink-900)] mb-1.5">
                Kategori Koleksi
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className="w-full h-11 px-3.5 rounded-xl border border-[var(--color-border-subtle)] bg-white text-sm text-[var(--color-ink-950)]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--color-ink-900)] mb-1.5">
                Lini Produk
              </label>
              <input
                type="text"
                value={form.line}
                onChange={(e) => setForm((p) => ({ ...p, line: e.target.value }))}
                placeholder="Extrait de Parfum / BC Series"
                className="w-full h-11 px-3.5 rounded-xl border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink-950)]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[var(--color-ink-900)] mb-1.5">
                  Badge Karakter
                </label>
                <select
                  value={form.gender}
                  onChange={(e) => setForm((p) => ({ ...p, gender: e.target.value }))}
                  className="w-full h-11 px-3 rounded-xl border border-[var(--color-border-subtle)] bg-white text-sm text-[var(--color-ink-950)]"
                >
                  <option value="Unisex">Unisex</option>
                  <option value="Pria">Pria</option>
                  <option value="Wanita">Wanita</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--color-ink-900)] mb-1.5">
                  Status Stok
                </label>
                <select
                  value={form.stockStatus}
                  onChange={(e) => setForm((p) => ({ ...p, stockStatus: e.target.value }))}
                  className="w-full h-11 px-3 rounded-xl border border-[var(--color-border-subtle)] bg-white text-sm text-[var(--color-ink-950)]"
                >
                  <option value="available">Tersedia</option>
                  <option value="preorder">Pre-Order</option>
                  <option value="soldout">Habis</option>
                </select>
              </div>
            </div>
          </div>

          {/* Aroma Profile */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[var(--color-ink-900)] mb-1.5">
                Keluarga Aroma
              </label>
              <input
                type="text"
                value={form.scentFamily}
                onChange={(e) => setForm((p) => ({ ...p, scentFamily: e.target.value }))}
                placeholder="Sweet Woody & Amber"
                className="w-full h-11 px-3.5 rounded-xl border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink-950)]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--color-ink-900)] mb-1.5">
                Aktivitas / Suasana
              </label>
              <input
                type="text"
                value={form.occasion}
                onChange={(e) => setForm((p) => ({ ...p, occasion: e.target.value }))}
                placeholder="Kerja 9-to-5 & Harian"
                className="w-full h-11 px-3.5 rounded-xl border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink-950)]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--color-ink-900)] mb-1.5">
                Ketahanan (Longevity)
              </label>
              <input
                type="text"
                value={form.longevity}
                onChange={(e) => setForm((p) => ({ ...p, longevity: e.target.value }))}
                placeholder="8 - 12 Jam"
                className="w-full h-11 px-3.5 rounded-xl border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink-950)]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--color-ink-900)] mb-1.5">
                Jejak Aroma (Sillage)
              </label>
              <input
                type="text"
                value={form.sillage}
                onChange={(e) => setForm((p) => ({ ...p, sillage: e.target.value }))}
                placeholder="Strong / Very Strong"
                className="w-full h-11 px-3.5 rounded-xl border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink-950)]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--color-ink-900)] mb-1.5">
              Deskripsi Produk
            </label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Deskripsi singkat aroma dan karakter parfum..."
              className="w-full p-3.5 rounded-xl border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink-950)]"
            />
          </div>

          {/* Notes Breakdown */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-[var(--color-ink-900)] mb-1.5">
                Top Notes (pisah koma)
              </label>
              <input
                type="text"
                value={form.topNotes}
                onChange={(e) => setForm((p) => ({ ...p, topNotes: e.target.value }))}
                placeholder="Bergamot, Pink Pepper"
                className="w-full h-10 px-3 rounded-xl border border-[var(--color-border-subtle)] text-xs text-[var(--color-ink-950)]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--color-ink-900)] mb-1.5">
                Middle Notes (pisah koma)
              </label>
              <input
                type="text"
                value={form.middleNotes}
                onChange={(e) => setForm((p) => ({ ...p, middleNotes: e.target.value }))}
                placeholder="Jasmine, Amberwood"
                className="w-full h-10 px-3 rounded-xl border border-[var(--color-border-subtle)] text-xs text-[var(--color-ink-950)]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--color-ink-900)] mb-1.5">
                Base Notes (pisah koma)
              </label>
              <input
                type="text"
                value={form.baseNotes}
                onChange={(e) => setForm((p) => ({ ...p, baseNotes: e.target.value }))}
                placeholder="Vanilla Bean, Cedarwood"
                className="w-full h-10 px-3 rounded-xl border border-[var(--color-border-subtle)] text-xs text-[var(--color-ink-950)]"
              />
            </div>
          </div>

          {/* Primary Image */}
          <div className="p-4 rounded-xl bg-[var(--color-surface-50)] border border-[var(--color-border-subtle)] flex flex-col sm:flex-row gap-4 items-center">
            <div className="w-20 h-20 rounded-xl bg-white border border-[var(--color-border-subtle)] flex items-center justify-center overflow-hidden shrink-0 p-1.5">
              <img
                src={form.image}
                alt="Preview utama"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex-1 w-full space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-bold text-[var(--color-ink-900)]">
                  Foto Utama Botol (Hero &amp; Thumbnail)
                </label>
                <label className="inline-flex items-center gap-1.5 min-h-8 px-3 rounded-lg bg-[var(--color-ink-950)] text-white text-[11px] font-semibold hover:bg-[var(--color-accent-900)] cursor-pointer">
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    disabled={uploadingTarget === 'main'}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      handleUploadFile(file, 'main');
                    }}
                  />
                  <span>{uploadingTarget === 'main' ? 'Mengunggah...' : 'Upload Foto'}</span>
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select
                  value={AVAILABLE_BOTTLE_IMAGES.some((i) => i.url === form.image) ? form.image : ''}
                  onChange={(e) => {
                    if (e.target.value) setForm((p) => ({ ...p, image: e.target.value }));
                  }}
                  className="h-10 px-3 rounded-xl border border-[var(--color-border-subtle)] bg-white text-xs text-[var(--color-ink-950)]"
                >
                  <option value="">Pilih dari aset Scentplus...</option>
                  {AVAILABLE_BOTTLE_IMAGES.map((img) => (
                    <option key={img.url} value={img.url}>
                      {img.label}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={form.image}
                  onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))}
                  placeholder="/images/scentplus/... atau https://..."
                  className="h-10 px-3 rounded-xl border border-[var(--color-border-subtle)] bg-white text-xs text-[var(--color-ink-950)]"
                />
              </div>
            </div>
          </div>

          {/* Variants Manager */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[var(--color-ink-950)]">
                  Varian Ukuran &amp; Harga
                </h3>
                <p className="text-xs text-[var(--color-ink-600)]">
                  Atur harga resmi dan foto masing-masing ukuran (50ml / 100ml).
                </p>
              </div>
              <button
                type="button"
                onClick={addVariant}
                className="inline-flex items-center gap-1.5 min-h-9 px-3 rounded-xl bg-[var(--color-surface-100)] text-xs font-bold text-[var(--color-ink-950)] hover:bg-[var(--color-ink-950)] hover:text-white transition-colors"
              >
                <PlusIcon className="w-3.5 h-3.5" />
                <span>Tambah Ukuran</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {form.variants.map((variant, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl border border-[var(--color-border-subtle)] bg-white grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
                >
                  <div className="sm:col-span-2 flex items-center gap-2">
                    <div className="w-10 h-10 rounded-lg bg-[var(--color-surface-50)] border border-[var(--color-border-subtle)] overflow-hidden shrink-0 flex items-center justify-center">
                      <img
                        src={variant.image || form.image}
                        alt={variant.size}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <input
                      type="text"
                      value={variant.size}
                      onChange={(e) => updateVariant(idx, 'size', e.target.value)}
                      placeholder="50ml"
                      className="w-full h-10 px-2.5 rounded-lg border border-[var(--color-border-subtle)] text-xs font-bold text-[var(--color-ink-950)]"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <input
                      type="number"
                      min="0"
                      step="1000"
                      value={variant.price}
                      onChange={(e) => updateVariant(idx, 'price', e.target.value)}
                      placeholder="219000"
                      className="w-full h-10 px-3 rounded-lg border border-[var(--color-border-subtle)] text-xs font-bold text-[var(--color-ink-950)] tabular-nums"
                    />
                  </div>

                  <div className="sm:col-span-6 grid grid-cols-1 sm:grid-cols-12 gap-1.5 items-center">
                    <select
                      value={AVAILABLE_BOTTLE_IMAGES.some((i) => i.url === variant.image) ? variant.image : ''}
                      onChange={(e) => {
                        if (e.target.value) updateVariant(idx, 'image', e.target.value);
                      }}
                      className="sm:col-span-5 h-10 px-2.5 rounded-lg border border-[var(--color-border-subtle)] bg-white text-xs text-[var(--color-ink-900)]"
                    >
                      <option value="">Preset foto...</option>
                      {AVAILABLE_BOTTLE_IMAGES.map((img) => (
                        <option key={img.url} value={img.url}>
                          {img.label}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={variant.image}
                      onChange={(e) => updateVariant(idx, 'image', e.target.value)}
                      placeholder="URL foto..."
                      className="sm:col-span-4 h-10 px-2.5 rounded-lg border border-[var(--color-border-subtle)] text-xs text-[var(--color-ink-700)]"
                    />
                    <label className="sm:col-span-3 h-10 px-2.5 rounded-lg bg-[var(--color-surface-100)] hover:bg-[var(--color-ink-950)] hover:text-white text-[11px] font-bold text-[var(--color-ink-900)] flex items-center justify-center cursor-pointer transition-colors">
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="sr-only"
                        disabled={uploadingTarget === idx}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          handleUploadFile(file, idx);
                        }}
                      />
                      <span>{uploadingTarget === idx ? 'Upload...' : 'Upload'}</span>
                    </label>
                  </div>

                  <div className="sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      disabled={form.variants.length <= 1}
                      onClick={() => removeVariant(idx)}
                      aria-label="Hapus ukuran"
                      className="w-9 h-9 rounded-lg flex items-center justify-center text-[var(--color-ink-600)] hover:text-[#C53030] hover:bg-[#FBEFEF] disabled:opacity-30"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Marketplace Direct Product Links */}
          <div className="p-4 rounded-2xl bg-[var(--color-surface-50)] border border-[var(--color-border-subtle)] space-y-3">
            <div>
              <p className="text-xs font-bold text-[var(--color-ink-950)]">
                Link Produk Marketplace (Opsional)
              </p>
              <p className="text-[11px] text-[var(--color-ink-600)] mt-0.5">
                Isi link produk langsung agar tombol Checkout Shopee / TikTok Shop otomatis membuka halaman parfum ini. Jika kosong, otomatis mengarah ke toko resmi SCENTPLUS.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-[var(--color-ink-700)] mb-1">
                  Link Produk Shopee
                </label>
                <input
                  type="url"
                  value={form.shopeeUrl}
                  onChange={(e) => setForm((p) => ({ ...p, shopeeUrl: e.target.value }))}
                  placeholder="https://shopee.co.id/..."
                  className="w-full h-10 px-3 rounded-xl border border-[var(--color-border-subtle)] bg-white text-xs text-[var(--color-ink-950)]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[var(--color-ink-700)] mb-1">
                  Link Produk TikTok Shop
                </label>
                <input
                  type="url"
                  value={form.tiktokUrl}
                  onChange={(e) => setForm((p) => ({ ...p, tiktokUrl: e.target.value }))}
                  placeholder="https://shop.tiktok.com/..."
                  className="w-full h-10 px-3 rounded-xl border border-[var(--color-border-subtle)] bg-white text-xs text-[var(--color-ink-950)]"
                />
              </div>
            </div>
          </div>

          {/* Active toggle */}
          <label className="flex items-center gap-3 p-3.5 rounded-xl bg-[var(--color-surface-50)] border border-[var(--color-border-subtle)]">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
              className="w-4 h-4 accent-[var(--color-accent-900)]"
            />
            <div>
              <p className="text-xs font-bold text-[var(--color-ink-950)]">
                Tampilkan produk ini di halaman storefront
              </p>
              <p className="text-[11px] text-[var(--color-ink-600)]">
                Jika dinonaktifkan, produk tersimpan sebagai draft dan tidak muncul di katalog pelanggan.
              </p>
            </div>
          </label>

          <div className="pt-2 flex flex-col-reverse sm:flex-row justify-end gap-2.5 border-t border-[var(--color-border-subtle)]">
            <button
              type="button"
              onClick={onClose}
              className="min-h-11 px-5 rounded-xl border border-[var(--color-border-subtle)] text-sm font-semibold text-[var(--color-ink-900)] hover:bg-[var(--color-surface-100)]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-11 px-6 rounded-xl bg-[var(--color-accent-900)] text-white text-sm font-semibold hover:bg-[var(--color-accent-800)] disabled:opacity-60"
            >
              {saving ? 'Menyimpan...' : isNew ? 'Tambah ke Katalog' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
