// Konfigurasi Pusat Toko & WACommerce Scentplus
// Ubah nomor WhatsApp CS di sini kapan saja tanpa perlu menyentuh komponen lain.

export const STORE_CONFIG = {
  brandName: 'SCENTPLUS',
  tagline: 'Human conscious fragrance brand. Extrait de Parfum dengan karakter aroma memikat dan tahan lama.',
  // Format internasional tanpa tanda '+' atau spasi (contoh: 6281111859631)
  whatsappCsNumber: '6281111859631',
  whatsappCsDisplay: '+62 811-1185-9631',
  csHours: 'Setiap hari, 08.00 - 22.00 WIB',
  email: 'scentplusparfume@gmail.com',
  location: 'Kota Cirebon, Jawa Barat',
  address: 'CSB Mall, Ruko Orange Blossom, Jl. DR. Cipto Mangunkusumo No.12, Pekiringan, Kec. Kesambi, Kota Cirebon, Jawa Barat 45131',
  socials: [
    {
      name: 'Instagram',
      handle: '@scentplusofficial',
      username: 'scentplusofficial',
      url: 'https://www.instagram.com/scentplusofficial/',
    },
    {
      name: 'TikTok',
      handle: '@scentplus',
      username: 'scentplus',
      url: 'https://www.tiktok.com/@scentplus',
    },
  ],
  promoCode: 'SCENT10',
  promoDiscountRate: 0.1,
  freeShippingThreshold: 250000,
  marketplaces: [
    { name: 'Shopee Official', url: 'https://s.shopee.co.id/AUw0MvQC3N' },
    { name: 'TikTok Shop', url: 'https://www.tiktok.com/@scentplus?_r=1&_t=ZS-9BrTnS1EKKi' },
  ],
};

export function formatRupiah(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function buildWhatsAppCheckoutUrl({
  cartItems,
  subtotal,
  discount,
  promoApplied,
  total,
  customerName,
  phone,
  address,
  notes,
  storeConfig = STORE_CONFIG,
}) {
  const lines = [
    'Halo CS Scentplus, saya ingin melakukan pemesanan melalui Website Resmi:',
    '',
    '*Daftar Pesanan:*',
  ];

  cartItems.forEach((item, index) => {
    lines.push(
      `${index + 1}. ${item.name} (${item.size}) x ${item.quantity} = ${formatRupiah(
        item.price * item.quantity
      )}`
    );
  });

  lines.push('');
  lines.push(`Subtotal: ${formatRupiah(subtotal)}`);
  if (promoApplied && discount > 0 && storeConfig.promoCode) {
    lines.push(`Kode Promo (${storeConfig.promoCode}): -${formatRupiah(discount)}`);
  }
  lines.push(`*Estimasi Total: ${formatRupiah(total)}*`);

  if (storeConfig.freeShippingThreshold > 0 && total >= storeConfig.freeShippingThreshold) {
    lines.push('Status Ongkir: Memenuhi syarat promo Gratis Ongkir');
  }

  if (customerName || phone || address) {
    lines.push('');
    lines.push('*Data Penerima:*');
    if (customerName) lines.push(`Nama: ${customerName}`);
    if (phone) lines.push(`No. WhatsApp: ${phone}`);
    if (address) lines.push(`Alamat: ${address}`);
    if (notes && notes.trim()) {
      lines.push(`Catatan: ${notes.trim()}`);
    }
    lines.push('');
    lines.push('Mohon dibantu cek ongkir dan info pembayarannya ya min. Terima kasih!');
  } else {
    lines.push('');
    lines.push('Mohon dibantu cek ongkir dan info pembayarannya ya min, nanti saya infokan nama dan alamat pengirimannya di sini. Terima kasih!');
  }

  const encoded = encodeURIComponent(lines.join('\n'));
  const waNumber = storeConfig.whatsappCsNumber || STORE_CONFIG.whatsappCsNumber;
  return `https://wa.me/${waNumber}?text=${encoded}`;
}
