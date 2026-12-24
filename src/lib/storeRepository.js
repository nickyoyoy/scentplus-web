import { PRODUCTS as DEFAULT_PRODUCTS } from '../data/catalog';
import { STORE_CONFIG as DEFAULT_STORE_CONFIG } from '../config/store';

const STORAGE_KEYS = {
  products: 'scentplus_admin_products_v1',
  settings: 'scentplus_admin_settings_v1',
  promos: 'scentplus_admin_promos_v1',
  orders: 'scentplus_admin_orders_v1',
  favorites: 'scentplus_admin_favorites_v1',
  sampleClaims: 'scentplus_sample_claims_v1',
  session: 'scentplus_admin_session_v1',
};

export const AVAILABLE_BOTTLE_IMAGES = [
  { label: 'Dominant Wild 50ml', url: '/images/scentplus/DOMINANT%20WILD%2035ml.png' },
  { label: 'Dominant Wild 100ml', url: '/images/scentplus/DOMINANT%20WILD%2050ml.png' },
  { label: 'Staycation 50ml', url: '/images/scentplus/STAYCATION%20PNG.png' },
  { label: '925 Signature 50ml', url: '/images/scentplus/925%2050ml%20fx.png' },
  { label: '925 Signature 100ml', url: '/images/scentplus/925%20bottle.png' },
  { label: 'Dominant 50ml', url: '/images/scentplus/DOMINANT%2050%20ML%20FX.png' },
  { label: 'Side Effect Wild 50ml', url: '/images/scentplus/PNG%20NEW%20SIDE%2050ml.png' },
  { label: 'Side Effect Wild 100ml', url: '/images/scentplus/PNG%20NEW%20SIDE%20100ml.png' },
  { label: '925 BC 50ml', url: '/images/scentplus/BC/925%20BC%2050ml.png' },
  { label: '925 BC 100ml (Editorial)', url: '/images/scentplus/BC/925%20BC%20100ml.jpg' },
  { label: '505 BC 50ml', url: '/images/scentplus/BC/505%20BC%2050ml.png' },
  { label: '505 BC 100ml (Editorial)', url: '/images/scentplus/BC/505%20BC%20100ml.jpg' },
  { label: 'LOVE BC 50ml', url: '/images/scentplus/BC/LOVE%20BC%2050ml.png' },
  { label: 'LOVE BC 100ml (Editorial)', url: '/images/scentplus/BC/LOVE%20BC%20100ml.jpg' },
  { label: 'PLACE BC 50ml', url: '/images/scentplus/BC/PLACE%20BC%2050ml.png' },
  { label: 'PLACE BC 100ml (Editorial)', url: '/images/scentplus/BC/PLACE%20BC%20100ml.jpg' },
  { label: 'WG BC 50ml', url: '/images/scentplus/BC/WG%20BC%2050ml.png' },
  { label: 'WG BC 100ml (Editorial)', url: '/images/scentplus/BC/WG%20BC%20100ml.jpg' },
  { label: 'MR CRUSH SPECIAL EDITION', url: '/images/scentplus/MR-CRUSH-SPECIAL-EDITION.png' },
  { label: 'Elite 35ml', url: '/images/scentplus/ELITE-35ml.png' },
  { label: 'Elite 50ml', url: '/images/scentplus/ELITE-50ml-v2.png' },
  { label: 'Elite 100ml', url: '/images/scentplus/ELITE-100ml-v2.png' },
  { label: 'Fiore Signature 50ml (Cutout)', url: '/images/scentplus/FIORE-SIGNATURE-50ml.png' },
  { label: 'DUO ELITE DW 50ml + Elite 35ml', url: '/images/scentplus/DUO-ELITE-DW50-E35.jpg' },
  { label: 'DUO ELITE DW 50ml + Elite 50ml', url: '/images/scentplus/DUO-ELITE-DW50-E50.jpg' },
  { label: 'DUO ELITE DW 100ml + Elite 50ml', url: '/images/scentplus/DUO-ELITE-DW100-E50.jpg' },
  { label: 'DUO ELITE DW 100ml + Elite 100ml', url: '/images/scentplus/DUO-ELITE-DW100-E100.jpg' },
];

export const DEFAULT_PROMOS = [
  {
    id: 'promo-coming-soon-1',
    topBg: 'bg-[#153E30]',
    topText: 'text-white',
    bottomBg: 'bg-[#EAF5F0]',
    title: 'Gratis Vial 5ml',
    description: 'Coba aroma SCENTPLUS gratis ukuran 5ml (varian random). Langsung klik untuk klaim lewat CS WhatsApp resmi.',
    image: '/images/promos/gratis-vial-5ml.jpg',
    alt: 'Sampel gratis vial parfum Scentplus 5ml',
    actionType: 'sample-claim',
    actionLabel: 'Klaim Free Vial 5ml via CS WhatsApp',
  },
  {
    id: 'promo-coming-soon-2',
    topBg: 'bg-[#B9382C]',
    topText: 'text-white',
    bottomBg: 'bg-[#FBEFEF]',
    title: 'Konsultasi Aroma Gratis',
    description: 'Bingung pilih wangi untuk kerja, harian, atau kado? Ceritakan seleramu, CS WhatsApp kami siap bantu pilihkan.',
    image: '/images/promos/konsultasi-aroma.jpg',
    alt: 'Konsultasi aroma gratis SCENTPLUS 925 Signature dan Fiore Signature',
    actionType: 'whatsapp',
    actionLabel: 'Konsultasi aroma gratis ke CS WhatsApp',
  },
  {
    id: 'promo-coming-soon-3',
    topBg: 'bg-[#EBC254]',
    topText: 'text-[#1C1917]',
    bottomBg: 'bg-[#FCF7E8]',
    title: 'Pesan Lebih Hemat via CS',
    description: 'Pesan langsung lewat CS WhatsApp resmi tanpa biaya admin tambahan—respons cepat, ramah & 100% original.',
    image: '/images/promos/pesan-hemat-cs.jpg',
    alt: 'Pesan hemat langsung ke CS WhatsApp SCENTPLUS Side Effect Wild',
    actionType: 'whatsapp',
    actionLabel: 'Pesan hemat langsung ke CS WhatsApp',
  },
];

export function getSupabaseConfig() {
  const url = (import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();
  return {
    url,
    anonKey,
    enabled: Boolean(url && anonKey),
  };
}

const DEFAULT_MARKETPLACE_URLS = {
  'dominant-wild': {
    shopee: 'https://shopee.co.id/product/710580275/24007478614',
    tiktok: 'https://vt.tokopedia.com/t/ZS95hHEPsxSTa-NVmPV/',
  },
  staycation: {
    shopee: 'https://shopee.co.id/shop/710580275/search?keyword=Staycation',
    tiktok: 'https://vt.tiktok.com/ZSsb5F985/?page=Mall',
  },
  '925-signature': {
    shopee: 'https://shopee.co.id/product/710580275/26929431160',
    tiktok: 'https://vt.tokopedia.com/t/ZS95h9FuJSwkR-MUr0T/',
  },
  dominant: {
    shopee: 'https://shopee.co.id/product/710580275/24007478614',
    tiktok: 'https://vt.tokopedia.com/t/ZS95hHEPsxSTa-NVmPV/',
  },
  'side-effect': {
    shopee: 'https://shopee.co.id/product/710580275/23033696379',
    tiktok: 'https://vt.tokopedia.com/t/ZS95h9HJSQqvX-w6h23/',
  },
  'bc-925': {
    shopee: 'https://shopee.co.id/product/710580275/55054902755',
    tiktok: 'https://vt.tokopedia.com/t/ZS95h9XdfbJVJ-WeBgG/',
  },
  'bc-505': {
    shopee: 'https://shopee.co.id/product/710580275/26094106118',
    tiktok: 'https://vt.tokopedia.com/t/ZS95h9q24s5Gy-KRwvw/',
  },
  'bc-love': {
    shopee: 'https://shopee.co.id/product/710580275/29994112323',
    tiktok: 'https://vt.tokopedia.com/t/ZS95h9sShDqcd-TGccC/',
  },
  'bc-place': {
    shopee: 'https://shopee.co.id/product/710580275/50354902853',
    tiktok: 'https://vt.tokopedia.com/t/ZS95h9GN77go9-G1J1Q/',
  },
  'bc-wg': {
    shopee: 'https://shopee.co.id/product/710580275/49804927294',
    tiktok: 'https://vt.tokopedia.com/t/ZS95h9Ww98Toj-edsoR/',
  },
  'mr-crush-special-edition': {
    shopee: 'https://shopee.co.id/shop/710580275/search?keyword=Mr%20Crush',
    tiktok: 'https://vt.tiktok.com/ZSsb5F985/?page=Mall',
  },
  elite: {
    shopee: 'https://shopee.co.id/product/710580275/29906440662',
    tiktok: 'https://vt.tiktok.com/ZSsb5F985/?page=Mall',
  },
  '925-muria': {
    shopee: 'https://shopee.co.id/product/710580275/56622179515',
    tiktok: 'https://vt.tiktok.com/ZSsb5F985/?page=Mall',
  },
  '925-mantradhara': {
    shopee: 'https://shopee.co.id/product/710580275/40936656670',
    tiktok: 'https://vt.tiktok.com/ZSsb5F985/?page=Mall',
  },
  'fiore-the-lantis': {
    shopee: 'https://shopee.co.id/product/710580275/58018272409',
    tiktok: 'https://vt.tiktok.com/ZSsb5F985/?page=Mall',
  },
  'duo-elite-bundle': {
    shopee: 'https://shopee.co.id/product/710580275/56869436728',
    tiktok: 'https://vt.tiktok.com/ZSsb5F985/?page=Mall',
  },
  'bc-505-bundle-best-seller': {
    shopee: 'https://shopee.co.id/product/710580275/45258202592',
    tiktok: 'https://vt.tiktok.com/ZSsb5F985/?page=Mall',
  },
  'live-stream-black-catalog-bundle': {
    shopee: 'https://shopee.co.id/product/710580275/27036896883',
    tiktok: 'https://vt.tiktok.com/ZSsb5F985/?page=Mall',
  },
  'pro-player-dominant-bundle': {
    shopee: 'https://shopee.co.id/product/710580275/25243058405',
    tiktok: 'https://vt.tiktok.com/ZSsb5F985/?page=Mall',
  },
  'fiore-5ml-bundle-best-seller': {
    shopee: 'https://shopee.co.id/product/710580275/49371031873',
    tiktok: 'https://vt.tiktok.com/ZSsb5F985/?page=Mall',
  },
  'best-seller-free-elite-35ml': {
    shopee: 'https://shopee.co.id/product/710580275/24943950925',
    tiktok: 'https://vt.tiktok.com/ZSsb5F985/?page=Mall',
  },
  '925-muria-bundle': {
    shopee: 'https://shopee.co.id/product/710580275/42137045213',
    tiktok: 'https://vt.tiktok.com/ZSsb5F985/?page=Mall',
  },
  'buy-1-get-3-special-bundle': {
    shopee: 'https://shopee.co.id/product/710580275/44329739775',
    tiktok: 'https://vt.tiktok.com/ZSsb5F985/?page=Mall',
  },
  '925-cultural-clashing-artisan': {
    shopee: 'https://shopee.co.id/product/710580275/41827473474',
    tiktok: 'https://vt.tiktok.com/ZSsb5F985/?page=Mall',
  },
  'special-live-flash-hour-bundle': {
    shopee: 'https://shopee.co.id/product/710580275/24043465104',
    tiktok: 'https://vt.tiktok.com/ZSsb5F985/?page=Mall',
  },
  'epic-deals-sew-elite-bundle': {
    shopee: 'https://shopee.co.id/product/710580275/28717189997',
    tiktok: 'https://vt.tiktok.com/ZSsb5F985/?page=Mall',
  },
};

function resolveFreshImageUrl(url, variantSize = '') {
  if (url === '/images/scentplus/ELITE-50ml.png') return '/images/scentplus/ELITE-50ml-v2.png';
  if (url === '/images/scentplus/ELITE-100ml.png') return '/images/scentplus/ELITE-100ml-v2.png';
  if (url === '/images/scentplus/FIORE-SIGNATURE-50ml.jpg') return '/images/scentplus/FIORE-SIGNATURE-50ml.png';
  if (url === '/images/scentplus/DUO-ELITE-BUNDLE.jpg') {
    if (/50ml.*35ml/i.test(variantSize)) return '/images/scentplus/DUO-ELITE-DW50-E35.jpg';
    if (/100ml.*50ml/i.test(variantSize)) return '/images/scentplus/DUO-ELITE-DW100-E50.jpg';
    if (/100ml.*100ml/i.test(variantSize)) return '/images/scentplus/DUO-ELITE-DW100-E100.jpg';
    return '/images/scentplus/DUO-ELITE-DW50-E50.jpg';
  }
  return url;
}

export function normalizeProduct(raw, idx = 0) {
  const baseImage = resolveFreshImageUrl(raw.image || raw.image_url || '/images/scentplus/STAYCATION%20PNG.png');
  const rawShopee = raw.shopeeUrl || raw.shopee_url || '';
  const defaultShopee = DEFAULT_MARKETPLACE_URLS[raw.id]?.shopee || '';
  const shopeeUrl =
    rawShopee && !rawShopee.includes('/search?keyword=')
      ? rawShopee
      : defaultShopee || rawShopee;
  return {
    id: raw.id,
    name: raw.name || 'Produk Baru',
    line: raw.line || 'Extrait de Parfum',
    gender: raw.gender || 'Unisex',
    category: raw.category || 'flagship',
    scentFamily: raw.scentFamily || raw.scent_family || '',
    occasion: raw.occasion || '',
    longevity: raw.longevity || '8 - 12 Jam',
    sillage: raw.sillage || 'Strong',
    description: raw.description || '',
    notes: {
      top: Array.isArray(raw.notes?.top) ? raw.notes.top : [],
      middle: Array.isArray(raw.notes?.middle) ? raw.notes.middle : [],
      base: Array.isArray(raw.notes?.base) ? raw.notes.base : [],
    },
    image: baseImage,
    shopeeUrl,
    tiktokUrl: raw.tiktokUrl || raw.tiktok_url || DEFAULT_MARKETPLACE_URLS[raw.id]?.tiktok || '',
    variants: Array.isArray(raw.variants) && raw.variants.length > 0
      ? raw.variants.map((v) => ({ ...v, image: resolveFreshImageUrl(v.image || baseImage, v.size) }))
      : [{ size: '50ml', price: 219000, image: baseImage }],
    sections: Array.isArray(raw.sections) ? raw.sections : ['featured'],
    isActive: raw.isActive !== undefined ? Boolean(raw.isActive) : raw.is_active !== undefined ? Boolean(raw.is_active) : true,
    stockStatus: raw.stockStatus || raw.stock_status || 'available',
    sortOrder: raw.sortOrder ?? raw.sort_order ?? idx,
  };
}

function toDbProductRow(p, idx = 0) {
  return {
    id: p.id,
    name: p.name,
    line: p.line,
    gender: p.gender,
    category: p.category,
    scent_family: p.scentFamily,
    occasion: p.occasion,
    longevity: p.longevity,
    sillage: p.sillage,
    description: p.description,
    notes: p.notes,
    image_url: p.image,
    shopee_url: (p.shopeeUrl || '').trim() || null,
    tiktok_url: (p.tiktokUrl || '').trim() || null,
    variants: p.variants,
    sections: p.sections,
    is_active: p.isActive !== false,
    stock_status: p.stockStatus || 'available',
    sort_order: p.sortOrder ?? idx,
    updated_at: new Date().toISOString(),
  };
}

function readLocal(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeLocal(key, value, notify = true) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    if (notify) {
      window.dispatchEvent(new Event('scentplus:data-updated'));
    }
  } catch {
    // ignore quota errors
  }
}

export function getSavedSession() {
  return readLocal(STORAGE_KEYS.session, null);
}

export function clearAdminSession() {
  try {
    window.localStorage.removeItem(STORAGE_KEYS.session);
  } catch {
    // ignore
  }
}

function getAuthHeaders(token) {
  const { anonKey } = getSupabaseConfig();
  return {
    apikey: anonKey,
    Authorization: `Bearer ${token || anonKey}`,
    'Content-Type': 'application/json',
  };
}

let refreshPromise = null;

async function refreshAdminSession() {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    const sb = getSupabaseConfig();
    const saved = getSavedSession();
    if (!sb.enabled || !saved?.refreshToken) {
      return null;
    }
    try {
      const res = await fetch(`${sb.url}/auth/v1/token?grant_type=refresh_token`, {
        method: 'POST',
        headers: {
          apikey: sb.anonKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refresh_token: saved.refreshToken }),
      });
      const data = await res.json();
      if (!res.ok || !data.access_token) {
        return null;
      }
      const nextSession = {
        mode: 'supabase',
        email: data.user?.email || saved.email,
        accessToken: data.access_token,
        refreshToken: data.refresh_token || saved.refreshToken,
        expiresAt: Date.now() + (Number(data.expires_in) || 3600) * 1000,
        loggedInAt: saved.loggedInAt || new Date().toISOString(),
      };
      writeLocal(STORAGE_KEYS.session, nextSession, false);
      window.dispatchEvent(new CustomEvent('scentplus:session-updated', { detail: nextSession }));
      return nextSession;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

function handleExpiredSession() {
  clearAdminSession();
  window.dispatchEvent(new Event('scentplus:session-expired'));
}

async function adminFetch(url, options = {}, accessToken = null) {
  let token = accessToken || getSavedSession()?.accessToken;
  const saved = getSavedSession();
  if (saved?.refreshToken && saved?.expiresAt && Date.now() > saved.expiresAt - 120000) {
    const refreshed = await refreshAdminSession();
    if (refreshed?.accessToken) {
      token = refreshed.accessToken;
    }
  }

  const buildOpts = (tok) => ({
    ...options,
    headers: {
      ...getAuthHeaders(tok),
      ...(options.headers || {}),
    },
  });

  let res = await fetch(url, buildOpts(token));
  if (res.status === 401 && token) {
    const refreshed = await refreshAdminSession();
    if (refreshed?.accessToken) {
      res = await fetch(url, buildOpts(refreshed.accessToken));
    } else {
      handleExpiredSession();
      throw new Error('Sesi login admin sudah habis. Silakan login ulang.');
    }
  }
  return res;
}

export async function adminSignIn({ email, password, passcode }) {
  const sb = getSupabaseConfig();
  if (sb.enabled) {
    const res = await fetch(`${sb.url}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: {
        apikey: sb.anonKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok || !data.access_token) {
      throw new Error(data.error_description || data.msg || 'Email atau password admin tidak valid.');
    }
    const session = {
      mode: 'supabase',
      email: data.user?.email || email,
      accessToken: data.access_token,
      refreshToken: data.refresh_token || null,
      expiresAt: Date.now() + (Number(data.expires_in) || 3600) * 1000,
      loggedInAt: new Date().toISOString(),
    };
    writeLocal(STORAGE_KEYS.session, session, false);
    return session;
  }

  if (!import.meta.env.DEV && !import.meta.env.VITE_ADMIN_PASSCODE) {
    throw new Error('Konfigurasi Supabase belum terpasang di environment.');
  }

  const expectedPasscode = (import.meta.env.VITE_ADMIN_PASSCODE || 'scentplus2026').trim();
  if ((passcode || '').trim() !== expectedPasscode) {
    throw new Error('Passcode admin salah.');
  }
  const session = {
    mode: 'local',
    email: 'admin@scentplusofficial.com',
    accessToken: null,
    loggedInAt: new Date().toISOString(),
  };
  writeLocal(STORAGE_KEYS.session, session, false);
  return session;
}

export function getDefaultProducts() {
  return DEFAULT_PRODUCTS.map((p, idx) => normalizeProduct(p, idx));
}

export function getCachedStoreData() {
  const cachedProducts = readLocal(STORAGE_KEYS.products, null);
  const products = Array.isArray(cachedProducts) && cachedProducts.length > 0
    ? cachedProducts.map((p, i) => normalizeProduct(p, i)).filter((p) => p.isActive !== false)
    : getDefaultProducts();
  const settings = { ...DEFAULT_STORE_CONFIG, ...(readLocal(STORAGE_KEYS.settings, {}) || {}) };
  const promos = readLocal(STORAGE_KEYS.promos, null) || DEFAULT_PROMOS;
  return { products, settings, promos };
}

export async function loadStoreData({ includeInactive = false, accessToken = null } = {}) {
  const sb = getSupabaseConfig();
  const fallbackProducts = readLocal(STORAGE_KEYS.products, null)?.map((p, i) => normalizeProduct(p, i)) || getDefaultProducts();
  const fallbackSettings = { ...DEFAULT_STORE_CONFIG, ...(readLocal(STORAGE_KEYS.settings, {}) || {}) };
  const fallbackPromos = readLocal(STORAGE_KEYS.promos, null) || DEFAULT_PROMOS;

  if (!sb.enabled) {
    return {
      mode: 'local',
      products: includeInactive ? fallbackProducts : fallbackProducts.filter((p) => p.isActive !== false),
      settings: fallbackSettings,
      promos: fallbackPromos,
    };
  }

  try {
    const prodFilter = includeInactive ? '' : '&is_active=eq.true';
    const [prodRes, setRes] = await Promise.all([
      fetch(`${sb.url}/rest/v1/products?select=*&order=sort_order.asc${prodFilter}`, {
        headers: getAuthHeaders(accessToken),
      }),
      fetch(`${sb.url}/rest/v1/store_settings?select=*`, {
        headers: getAuthHeaders(accessToken),
      }),
    ]);

    let products = fallbackProducts;
    if (prodRes.ok) {
      const rows = await prodRes.json();
      if (Array.isArray(rows) && rows.length > 0) {
        products = rows.map((r, i) => normalizeProduct(r, i));
        if (includeInactive) {
          writeLocal(STORAGE_KEYS.products, products, false);
        } else {
          // Cache active storefront products for instant zero-flash load on next visit
          writeLocal(STORAGE_KEYS.products, products, false);
        }
      }
    }

    let settings = fallbackSettings;
    let promos = fallbackPromos;
    if (setRes.ok) {
      const rows = await setRes.json();
      if (Array.isArray(rows)) {
        const sRow = rows.find((r) => r.key === 'store_config');
        const pRow = rows.find((r) => r.key === 'promo_cards');
        if (sRow?.value) {
          settings = { ...DEFAULT_STORE_CONFIG, ...sRow.value };
          writeLocal(STORAGE_KEYS.settings, settings, false);
        }
        if (Array.isArray(pRow?.value) && pRow.value.length > 0) {
          promos = pRow.value;
          writeLocal(STORAGE_KEYS.promos, promos, false);
        }
      }
    }

    return {
      mode: 'supabase',
      products: includeInactive ? products : products.filter((p) => p.isActive !== false),
      settings,
      promos,
    };
  } catch {
    return {
      mode: 'local-fallback',
      products: includeInactive ? fallbackProducts : fallbackProducts.filter((p) => p.isActive !== false),
      settings: fallbackSettings,
      promos: fallbackPromos,
    };
  }
}

export async function saveProduct(product, allProducts, accessToken = null) {
  const normalized = normalizeProduct(product, product.sortOrder ?? allProducts.length);
  const exists = allProducts.some((p) => p.id === normalized.id);
  const nextProducts = exists
    ? allProducts.map((p) => (p.id === normalized.id ? normalized : p))
    : [...allProducts, normalized];

  writeLocal(STORAGE_KEYS.products, nextProducts);

  const sb = getSupabaseConfig();
  if (sb.enabled && accessToken) {
    const res = await adminFetch(
      `${sb.url}/rest/v1/products`,
      {
        method: 'POST',
        headers: {
          Prefer: 'resolution=merge-duplicates,return=representation',
        },
        body: JSON.stringify(toDbProductRow(normalized, normalized.sortOrder)),
      },
      accessToken
    );
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Gagal menyimpan ke Supabase: ${errText}`);
    }
  }
  return nextProducts;
}

export async function deleteProduct(productId, allProducts, accessToken = null) {
  const nextProducts = allProducts.filter((p) => p.id !== productId);
  writeLocal(STORAGE_KEYS.products, nextProducts);

  const sb = getSupabaseConfig();
  if (sb.enabled && accessToken) {
    const res = await adminFetch(
      `${sb.url}/rest/v1/products?id=eq.${encodeURIComponent(productId)}`,
      { method: 'DELETE' },
      accessToken
    );
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Gagal menghapus dari Supabase: ${errText}`);
    }
  }
  return nextProducts;
}

export function mergeWithDefaultProducts(existingProducts = []) {
  const byId = new Map((existingProducts || []).map((p) => [p.id, p]));
  const merged = getDefaultProducts().map((def, idx) =>
    byId.has(def.id) ? normalizeProduct(byId.get(def.id), idx) : def
  );
  for (const p of existingProducts || []) {
    if (!merged.some((m) => m.id === p.id)) {
      merged.push(normalizeProduct(p, merged.length));
    }
  }
  return merged;
}

export async function seedProductsToSupabase(products, accessToken) {
  const sb = getSupabaseConfig();
  if (!sb.enabled || !accessToken) {
    throw new Error('Supabase belum terhubung atau sesi admin belum login.');
  }
  const merged = mergeWithDefaultProducts(products);
  writeLocal(STORAGE_KEYS.products, merged);
  const rows = merged.map((p, idx) => toDbProductRow(normalizeProduct(p, idx), idx));
  const res = await adminFetch(
    `${sb.url}/rest/v1/products`,
    {
      method: 'POST',
      headers: {
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify(rows),
    },
    accessToken
  );
  if (!res.ok) {
    throw new Error(`Gagal seed produk: ${await res.text()}`);
  }
  return merged;
}

export async function saveSettingsAndPromos({ settings, promos }, accessToken = null) {
  writeLocal(STORAGE_KEYS.settings, settings);
  writeLocal(STORAGE_KEYS.promos, promos);

  const sb = getSupabaseConfig();
  if (sb.enabled && accessToken) {
    const payload = [
      { key: 'store_config', value: settings, updated_at: new Date().toISOString() },
      { key: 'promo_cards', value: promos, updated_at: new Date().toISOString() },
    ];
    const res = await adminFetch(
      `${sb.url}/rest/v1/store_settings`,
      {
        method: 'POST',
        headers: {
          Prefer: 'resolution=merge-duplicates',
        },
        body: JSON.stringify(payload),
      },
      accessToken
    );
    if (!res.ok) {
      throw new Error(`Gagal menyimpan pengaturan ke Supabase: ${await res.text()}`);
    }
  }
}

export function resetLocalOverrides() {
  try {
    window.localStorage.removeItem(STORAGE_KEYS.products);
    window.localStorage.removeItem(STORAGE_KEYS.settings);
    window.localStorage.removeItem(STORAGE_KEYS.promos);
    window.dispatchEvent(new Event('scentplus:data-updated'));
  } catch {
    // ignore
  }
}

export async function recordCheckoutLead({
  customerName,
  phone,
  address,
  notes,
  cartItems,
  subtotal,
  discount,
  total,
  promoCode,
}) {
  const now = new Date();
  const orderCode = `SP-${now.getFullYear().toString().slice(-2)}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate()
  ).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;

  const lead = {
    id: `local-${Date.now()}`,
    order_code: orderCode,
    customer_name: customerName,
    customer_phone: phone,
    customer_address: address,
    customer_notes: notes || '',
    items: cartItems.map((i) => ({
      productId: i.productId,
      name: i.name,
      size: i.size,
      price: i.price,
      quantity: i.quantity,
    })),
    subtotal,
    discount,
    total,
    promo_code: promoCode || null,
    status: 'redirected_wa',
    created_at: now.toISOString(),
  };

  const existing = readLocal(STORAGE_KEYS.orders, []);
  writeLocal(STORAGE_KEYS.orders, [lead, ...existing].slice(0, 200), false);

  const sb = getSupabaseConfig();
  if (sb.enabled) {
    try {
      const dbLead = { ...lead };
      delete dbLead.id;
      await fetch(`${sb.url}/rest/v1/orders`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(dbLead),
      });
    } catch {
      // Never block WhatsApp checkout if analytics/lead logging fails
    }
  }

  return lead;
}

export async function loadOrders(accessToken = null) {
  const localOrders = readLocal(STORAGE_KEYS.orders, []);
  const sb = getSupabaseConfig();
  if (!sb.enabled || !accessToken) return localOrders;

  try {
    const res = await adminFetch(
      `${sb.url}/rest/v1/orders?select=*&order=created_at.desc&limit=200`,
      {},
      accessToken
    );
    if (res.ok) {
      const rows = await res.json();
      if (Array.isArray(rows)) return rows;
    }
  } catch {
    // fallback
  }
  return localOrders;
}

export async function updateOrderStatus(orderId, status, orders, accessToken = null) {
  const next = orders.map((o) => (o.id === orderId ? { ...o, status } : o));
  writeLocal(STORAGE_KEYS.orders, next);

  const sb = getSupabaseConfig();
  if (sb.enabled && accessToken && !String(orderId).startsWith('local-')) {
    const res = await adminFetch(
      `${sb.url}/rest/v1/orders?id=eq.${encodeURIComponent(orderId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      },
      accessToken
    );
    if (!res.ok) {
      throw new Error(`Gagal mengubah status pesanan: ${await res.text()}`);
    }
  }
  return next;
}

export async function recordSampleClaim({
  fullName,
  phone,
  socialHandle,
  preferredScent = 'Rekomendasi Best Seller',
}) {
  const claim = {
    id: `sample-${Date.now()}`,
    full_name: fullName,
    phone,
    social_handle: socialHandle,
    preferred_scent: preferredScent,
    status: 'new',
    created_at: new Date().toISOString(),
  };

  const existing = readLocal(STORAGE_KEYS.sampleClaims, []);
  writeLocal(STORAGE_KEYS.sampleClaims, [claim, ...existing].slice(0, 500), false);

  const sb = getSupabaseConfig();
  if (sb.enabled) {
    try {
      const dbRow = {
        full_name: claim.full_name,
        phone: claim.phone,
        social_handle: claim.social_handle,
        preferred_scent: claim.preferred_scent,
        status: claim.status,
      };
      const res = await fetch(`${sb.url}/rest/v1/sample_claims`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(dbRow),
      });

      // Fallback into orders table if sample_claims migration hasn't been run yet
      if (!res.ok) {
        await fetch(`${sb.url}/rest/v1/orders`, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({
            order_code: `VIAL-${Math.floor(1000 + Math.random() * 9000)}`,
            customer_name: claim.full_name,
            customer_phone: claim.phone,
            customer_address: `Sosmed: ${claim.social_handle}`,
            customer_notes: `Klaim Free Vial 5ml | Aroma: ${claim.preferred_scent}`,
            items: [{ name: 'Free Vial 5ml', size: '5ml', qty: 1, price: 0 }],
            subtotal: 0,
            discount: 0,
            total: 0,
            promo_code: 'FREE-VIAL-5ML',
            status: 'free_sample_claim',
          }),
        });
      }
    } catch {
      // Never block UI if remote logging fails
    }
  }

  return claim;
}

export async function loadSampleClaims(accessToken = null) {
  const localClaims = readLocal(STORAGE_KEYS.sampleClaims, []);
  const sb = getSupabaseConfig();
  if (!sb.enabled || !accessToken) return localClaims;

  try {
    const res = await adminFetch(
      `${sb.url}/rest/v1/sample_claims?select=*&order=created_at.desc&limit=500`,
      {},
      accessToken
    );
    if (res.ok) {
      const rows = await res.json();
      if (Array.isArray(rows)) return rows;
    }
  } catch {
    // fallback if sample_claims table hasn't been created yet
  }
  return localClaims;
}

export async function updateSampleClaimStatus(claimId, status, claims, accessToken = null) {
  const next = claims.map((c) => (c.id === claimId ? { ...c, status } : c));
  writeLocal(STORAGE_KEYS.sampleClaims, next, false);

  const sb = getSupabaseConfig();
  if (sb.enabled && accessToken && !String(claimId).startsWith('sample-')) {
    const res = await adminFetch(
      `${sb.url}/rest/v1/sample_claims?id=eq.${encodeURIComponent(claimId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      },
      accessToken
    );
    if (!res.ok) {
      throw new Error(`Gagal mengubah status klaim: ${await res.text()}`);
    }
  }
  return next;
}

async function compressImageForUpload(file, maxDim = 1000, quality = 0.85) {
  try {
    if (typeof document === 'undefined' || !file.type.startsWith('image/')) return file;
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    const targetW = Math.max(1, Math.round(bitmap.width * scale));
    const targetH = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      bitmap.close?.();
      return file;
    }
    ctx.drawImage(bitmap, 0, 0, targetW, targetH);
    bitmap.close?.();

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', quality));
    if (blob && blob.size > 0 && blob.size < file.size) {
      return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.webp', { type: 'image/webp' });
    }
  } catch {
    // Fallback to original file
  }
  return file;
}

export async function uploadProductImage(file, accessToken = null) {
  if (!file) throw new Error('Pilih file foto terlebih dahulu.');
  if (!file.type.startsWith('image/')) {
    throw new Error('File harus berupa gambar (PNG, JPG, atau WebP).');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Ukuran foto maksimal 5 MB.');
  }

  const sb = getSupabaseConfig();
  if (!sb.enabled || !accessToken) {
    throw new Error('Upload foto butuh mode Supabase Live (login admin).');
  }

  const optimizedFile = await compressImageForUpload(file);

  const ext = (optimizedFile.name.split('.').pop() || 'webp').toLowerCase().replace(/[^a-z0-9]/g, '');
  const baseName = optimizedFile.name
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'bottle';
  const objectPath = `${Date.now()}-${baseName}.${ext || 'webp'}`;

  const res = await adminFetch(
    `${sb.url}/storage/v1/object/product-images/${objectPath}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': optimizedFile.type,
        'x-upsert': 'true',
      },
      body: optimizedFile,
    },
    accessToken
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(
      errText.includes('Bucket not found')
        ? 'Bucket "product-images" belum dibuat. Jalankan SQL Storage di supabase/schema.sql pada SQL Editor.'
        : `Gagal upload foto: ${errText}`
    );
  }

  return `${sb.url}/storage/v1/object/public/product-images/${objectPath}`;
}

export async function recordFavoriteEvent(product, action = 'add') {
  if (!product?.id) return;
  const normalizedAction = action === 'remove' ? 'remove' : 'add';
  const event = {
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    product_id: product.id,
    product_name: product.name || product.id,
    action: normalizedAction,
    created_at: new Date().toISOString(),
  };

  const existing = readLocal(STORAGE_KEYS.favorites, []);
  writeLocal(STORAGE_KEYS.favorites, [event, ...existing].slice(0, 1000), false);

  const sb = getSupabaseConfig();
  if (sb.enabled) {
    try {
      await fetch(`${sb.url}/rest/v1/favorite_events`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          product_id: event.product_id,
          product_name: event.product_name,
          action: event.action,
        }),
      });
    } catch {
      // Never block storefront wishlist interaction if analytics logging fails
    }
  }
}

function aggregateFavoriteRows(rows = []) {
  const map = new Map();
  let totalAddClicks = 0;

  for (const row of rows) {
    if (!row?.product_id) continue;
    const isRemove = row.action === 'remove';
    if (!isRemove) totalAddClicks += 1;

    const prev = map.get(row.product_id);
    if (prev) {
      if (isRemove) {
        prev.removeCount += 1;
      } else {
        prev.addCount += 1;
      }
      if (row.product_name) prev.productName = row.product_name;
    } else {
      map.set(row.product_id, {
        productId: row.product_id,
        productName: row.product_name || row.product_id,
        addCount: isRemove ? 0 : 1,
        removeCount: isRemove ? 1 : 0,
      });
    }
  }

  const ranking = Array.from(map.values())
    .map((item) => ({
      productId: item.productId,
      productName: item.productName,
      count: Math.max(0, item.addCount - item.removeCount),
      addCount: item.addCount,
    }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count || b.addCount - a.addCount);

  const totalLikes = ranking.reduce((sum, item) => sum + item.count, 0);

  return {
    totalLikes,
    totalAddClicks,
    ranking,
  };
}

export async function loadFavoriteStats(accessToken = null) {
  const localEvents = readLocal(STORAGE_KEYS.favorites, []);
  const sb = getSupabaseConfig();
  if (!sb.enabled || !accessToken) {
    return aggregateFavoriteRows(localEvents);
  }

  try {
    const res = await adminFetch(
      `${sb.url}/rest/v1/favorite_events?select=product_id,product_name,action,created_at&order=created_at.desc&limit=5000`,
      {},
      accessToken
    );
    if (res.ok) {
      const rows = await res.json();
      if (Array.isArray(rows)) {
        return aggregateFavoriteRows(rows);
      }
    }
  } catch {
    // fallback to local
  }
  return aggregateFavoriteRows(localEvents);
}

export async function clearFavoriteEvents(accessToken = null) {
  try {
    window.localStorage.removeItem(STORAGE_KEYS.favorites);
  } catch {
    // ignore
  }

  const sb = getSupabaseConfig();
  if (sb.enabled && accessToken) {
    const res = await adminFetch(
      `${sb.url}/rest/v1/favorite_events?id=not.is.null`,
      { method: 'DELETE' },
      accessToken
    );
    if (!res.ok) {
      throw new Error(`Gagal mereset data favorit: ${await res.text()}`);
    }
  }
  return { totalLikes: 0, totalAddClicks: 0, ranking: [] };
}
