// Build-time SEO prerender & sitemap generator untuk SCENTPLUS Official Store.
// Menghasilkan HTML statis bermeta unik + JSON-LD (Product, ItemList, CollectionPage, BreadcrumbList)
// dan konten semantik awal di dalam #root untuk Homepage, 26 halaman /produk/<slug>, & 5 halaman /koleksi/<id>.
// Saat React mount di browser, tampilan UI tetap 100% identik tanpa perubahan visual.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CATEGORIES, PRODUCTS } from '../src/data/catalog.js';
import { STORE_CONFIG } from '../src/config/store.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const PUBLIC_DIR = path.join(ROOT, 'public');
const SITE_ORIGIN = 'https://www.scentplusofficial.com';

const baseHtmlPath = path.join(DIST, 'index.html');
if (!fs.existsSync(baseHtmlPath)) {
  throw new Error('dist/index.html tidak ditemukan. Jalankan vite build terlebih dahulu.');
}
const baseTemplate = fs.readFileSync(baseHtmlPath, 'utf8');

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

function absUrl(pathname) {
  if (!pathname) return `${SITE_ORIGIN}/`;
  if (/^https?:\/\//i.test(pathname)) return pathname;
  return `${SITE_ORIGIN}${pathname.startsWith('/') ? pathname : `/${pathname}`}`;
}

function formatIdr(n) {
  return `Rp${Number(n || 0).toLocaleString('id-ID')}`;
}

function getPriceBounds(product) {
  const prices = (product.variants || [])
    .map((v) => Number(v.price || 0))
    .filter((n) => n > 0);
  if (prices.length === 0) return { min: 0, max: 0 };
  return { min: Math.min(...prices), max: Math.max(...prices) };
}

function todayWib() {
  const now = new Date(Date.now() + 7 * 3600 * 1000);
  return now.toISOString().slice(0, 10);
}

function replaceMetaAndInject(template, {
  title,
  description,
  canonicalUrl,
  ogType = 'website',
  ogTitle,
  ogDescription,
  ogImage,
  extraJsonLd = [],
  rootHtml = '',
}) {
  let html = template;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/i,
    `<meta name="description" content="${escapeHtml(description)}" />`,
  );
  html = html.replace(
    /<link\s+rel="canonical"[\s\S]*?\/>/i,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:type"[\s\S]*?\/>/i,
    `<meta property="og:type" content="${escapeHtml(ogType)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:url"[\s\S]*?\/>/i,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:title"[\s\S]*?\/>/i,
    `<meta property="og:title" content="${escapeHtml(ogTitle || title)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/i,
    `<meta property="og:description" content="${escapeHtml(ogDescription || description)}" />`,
  );
  if (ogImage) {
    html = html.replace(
      /<meta\s+property="og:image"[\s\S]*?\/>/i,
      `<meta property="og:image" content="${escapeHtml(ogImage)}" />`,
    );
    html = html.replace(
      /<meta\s+name="twitter:image"[\s\S]*?\/>/i,
      `<meta name="twitter:image" content="${escapeHtml(ogImage)}" />`,
    );
  }
  html = html.replace(
    /<meta\s+name="twitter:title"[\s\S]*?\/>/i,
    `<meta name="twitter:title" content="${escapeHtml(ogTitle || title)}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/>/i,
    `<meta name="twitter:description" content="${escapeHtml(ogDescription || description)}" />`,
  );

  if (extraJsonLd.length > 0) {
    const scripts = extraJsonLd
      .map((schema) => `    <script type="application/ld+json">${safeJsonLd(schema)}</script>`)
      .join('\n');
    html = html.replace('</head>', `${scripts}\n  </head>`);
  }

  if (rootHtml) {
    html = html.replace('<div id="root"></div>', `<div id="root">${rootHtml}</div>`);
  }

  return html;
}

const PRERENDER_CSS = `<style>
.sp-pr{font-family:'Plus Jakarta Sans',ui-sans-serif,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#111315;background:#fff;margin:0;line-height:1.5;min-height:100vh}
.sp-pr *{box-sizing:border-box}
.sp-pr a{color:inherit;text-decoration:none}
.sp-pr-hd{border-bottom:1px solid #e7e9eb;background:#fff}
.sp-pr-hd-in{max-width:1280px;margin:0 auto;padding:0 16px;height:64px;display:flex;align-items:center;justify-content:center;gap:10px;font-weight:800;font-size:20px;letter-spacing:-.02em}
.sp-pr-hd-in img{width:28px;height:28px;object-fit:contain}
.sp-pr-wrap{max-width:1280px;margin:0 auto;padding:14px 16px 40px}
.sp-pr-hero{border-radius:24px;border:1px solid rgba(0,0,0,.04);background:linear-gradient(135deg,#DCE8E3 0%,#EBF2EF 55%,#F4EFE6 100%);min-height:420px;padding:20px 20px 18px;display:flex;flex-direction:column;justify-content:space-between;position:relative;overflow:hidden}
.sp-pr-wm{text-align:center;font-weight:800;font-size:clamp(2.8rem,12vw,9rem);line-height:1;letter-spacing:-.03em;color:rgba(255,255,255,.78);user-select:none;margin-top:8px}
.sp-pr-bottles{display:flex;align-items:flex-end;justify-content:center;gap:clamp(10px,3vw,32px);padding:8px 0 18px}
.sp-pr-bottles img{height:clamp(88px,14vw,122px);width:auto;object-fit:contain;filter:drop-shadow(0 14px 16px rgba(17,19,21,.16))}
.sp-pr-bar{background:rgba(255,255,255,.95);border:1px solid #fff;border-radius:16px;padding:14px 18px;box-shadow:0 2px 6px rgba(17,19,21,.04)}
.sp-pr-bar h1{margin:0;font-size:clamp(1.1rem,2.4vw,1.35rem);font-weight:800;line-height:1.3;color:#111315}
.sp-pr-bar p{margin:4px 0 0;font-size:13px;color:#475059}
.sp-pr-sec{margin-top:28px}
.sp-pr-sec h2{margin:0 0 14px;font-size:20px;font-weight:700;color:#111315}
.sp-pr-cats{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:10px}
.sp-pr-cats a{display:inline-flex;align-items:center;padding:9px 14px;border-radius:999px;background:#f7f8f9;border:1px solid #e7e9eb;font-size:13px;font-weight:600;color:#111315}
.sp-pr-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px}
.sp-pr-card{border:1px solid #e7e9eb;border-radius:16px;padding:14px;background:#fff}
.sp-pr-card h3{margin:0;font-size:15px;font-weight:700;color:#111315}
.sp-pr-card p{margin:6px 0 0;font-size:12px;color:#525b64;line-height:1.45}
.sp-pr-bc{font-size:12px;color:#525b64;margin-bottom:14px}
.sp-pr-bc a{text-decoration:underline;text-underline-offset:2px}
.sp-pr-pd{display:grid;grid-template-columns:1fr;gap:20px;background:#fff;border:1px solid #e7e9eb;border-radius:20px;padding:20px}
.sp-pr-pd-img{background:#f7f8f9;border-radius:16px;padding:16px;display:flex;align-items:center;justify-content:center;max-height:360px}
.sp-pr-pd-img img{max-height:300px;max-width:100%;object-fit:contain}
.sp-pr-pd h1{margin:0;font-size:clamp(1.35rem,3vw,1.9rem);font-weight:800;line-height:1.25}
.sp-pr-pd p{margin:10px 0 0;font-size:14px;color:#475059}
.sp-pr-pd ul{margin:12px 0 0;padding-left:18px;font-size:13px;color:#475059}
.sp-pr-pd h2{margin:16px 0 6px;font-size:15px;font-weight:700}
@media(min-width:768px){.sp-pr-hd-in{height:72px;font-size:24px}.sp-pr-wrap{padding:14px 24px 48px}.sp-pr-hero{border-radius:30px;min-height:430px;padding:26px 32px 18px}.sp-pr-pd{grid-template-columns:5fr 7fr;padding:28px}}
</style>`;

const PRERENDER_HEADER = `<header class="sp-pr-hd"><div class="sp-pr-hd-in"><img src="/images/scentplus-logo-dark.png" alt="Logo SCENTPLUS" width="28" height="28" /><span>SCENTPLUS</span></div></header>`;

const categoryMap = new Map(CATEGORIES.map((c) => [c.id, c]));

// 1. Enhance Homepage (dist/index.html)
const homeItemListSchema = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'Koleksi Extrait de Parfum SCENTPLUS Official',
  numberOfItems: PRODUCTS.length,
  itemListElement: PRODUCTS.map((p, idx) => ({
    '@type': 'ListItem',
    position: idx + 1,
    name: `${p.name} — ${p.line}`,
    url: `${SITE_ORIGIN}/produk/${p.id}`,
  })),
};

const homeSemanticHtml = `${PRERENDER_CSS}
<div class="sp-pr">
  ${PRERENDER_HEADER}
  <main class="sp-pr-wrap">
    <section class="sp-pr-hero" aria-label="Banner Utama SCENTPLUS">
      <div class="sp-pr-wm" aria-hidden="true">SCENTPLUS</div>
      <div class="sp-pr-bottles">
        <img src="/images/scentplus/925%2050ml%20fx.png" alt="925 Signature 50ml" width="110" height="130" />
        <img src="/images/scentplus/FIORE-SIGNATURE-50ml.png" alt="Fiore Signature 50ml" width="110" height="130" />
        <img src="/images/scentplus/STAYCATION%20PNG.png" alt="Staycation 50ml" width="110" height="130" />
        <img src="/images/scentplus/DOMINANT%20WILD%2035ml.png" alt="Dominant Wild 50ml" width="110" height="130" />
        <img src="/images/scentplus/ELITE-50ml-v2.png" alt="Elite 50ml" width="110" height="130" />
      </div>
      <div class="sp-pr-bar">
        <h1>Extrait de Parfum Tahan Lama untuk Setiap Momen</h1>
        <p>${escapeHtml(STORE_CONFIG.tagline)}</p>
      </div>
    </section>
    <section class="sp-pr-sec" aria-label="Kategori Koleksi">
      <h2>Kategori Populer</h2>
      <ul class="sp-pr-cats">
        ${CATEGORIES.map(
          (c) =>
            `<li><a href="/koleksi/${escapeHtml(c.id)}">${escapeHtml(c.name)} — ${escapeHtml(c.subtitle)}</a></li>`,
        ).join('\n        ')}
      </ul>
    </section>
    <section class="sp-pr-sec" aria-label="Katalog Produk SCENTPLUS">
      <h2>Koleksi Extrait de Parfum SCENTPLUS</h2>
      <ul class="sp-pr-grid">
        ${PRODUCTS.map((p) => {
          const { min } = getPriceBounds(p);
          const sizes = (p.variants || []).map((v) => v.size).join(', ');
          return `<li class="sp-pr-card"><article><h3><a href="/produk/${escapeHtml(p.id)}">${escapeHtml(p.name)} (${escapeHtml(p.line)})</a></h3><p>${escapeHtml(p.description)}</p><p>${escapeHtml(p.scentFamily)} · ${escapeHtml(p.longevity)} · ${escapeHtml(sizes)} · Mulai ${escapeHtml(formatIdr(min))}</p></article></li>`;
        }).join('\n        ')}
      </ul>
    </section>
  </main>
</div>
`.trim();

const enhancedHomeHtml = replaceMetaAndInject(baseTemplate, {
  title: 'SCENTPLUS Official Store - Extrait de Parfum & Koleksi Aroma Khas',
  description:
    'Website resmi Scentplus. Temukan koleksi Extrait de Parfum seperti Staycation, Dominant Wild, Side Effect Wild, 925 Signature, dan BC Series dengan pemesanan langsung ke CS WhatsApp.',
  canonicalUrl: `${SITE_ORIGIN}/`,
  ogType: 'website',
  ogImage: `${SITE_ORIGIN}/images/scentplus/DUO-ELITE-BUNDLE.jpg`,
  extraJsonLd: [homeItemListSchema],
  rootHtml: homeSemanticHtml,
});
fs.writeFileSync(baseHtmlPath, enhancedHomeHtml, 'utf8');

// 2. Generate 26 Pre-rendered Product Pages (dist/produk/<id>/index.html)
for (const p of PRODUCTS) {
  const cat = categoryMap.get(p.category);
  const { min, max } = getPriceBounds(p);
  const sizes = (p.variants || []).map((v) => v.size).join(' & ');
  const productUrl = `${SITE_ORIGIN}/produk/${p.id}`;
  const productImgUrl = absUrl(p.image);
  const topNotes = (p.notes?.top || []).join(', ');
  const midNotes = (p.notes?.middle || []).join(', ');
  const baseNotes = (p.notes?.base || []).join(', ');

  const title = `${p.name} ${p.line} (${sizes || '50ml'}) — SCENTPLUS Official`;
  const priceText = min > 0 ? `Mulai ${formatIdr(min)}. ` : '';
  const description = `${p.name} ${p.line} (${p.gender}) oleh SCENTPLUS. ${p.scentFamily}, ketahanan ${p.longevity}. ${priceText}${p.description}`.slice(
    0,
    160,
  );

  const offers =
    (p.variants || []).length > 1
      ? {
          '@type': 'AggregateOffer',
          priceCurrency: 'IDR',
          lowPrice: min,
          highPrice: max,
          offerCount: p.variants.length,
          availability: 'https://schema.org/InStock',
          url: productUrl,
          offers: p.variants.map((v) => ({
            '@type': 'Offer',
            name: `${p.name} ${v.size}`,
            priceCurrency: 'IDR',
            price: v.price,
            availability: 'https://schema.org/InStock',
            url: productUrl,
          })),
        }
      : {
          '@type': 'Offer',
          priceCurrency: 'IDR',
          price: min,
          availability: 'https://schema.org/InStock',
          url: productUrl,
        };

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${p.name} ${p.line}`,
    sku: p.id.toUpperCase(),
    description: `${p.description} Aroma: ${p.scentFamily}. Top notes: ${topNotes}. Middle notes: ${midNotes}. Base notes: ${baseNotes}. Ketahanan: ${p.longevity}.`,
    image: [productImgUrl],
    category: cat ? cat.name : p.line,
    brand: {
      '@type': 'Brand',
      name: STORE_CONFIG.brandName,
    },
    offers,
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SITE_ORIGIN}/` },
      ...(cat
        ? [{ '@type': 'ListItem', position: 2, name: cat.name, item: `${SITE_ORIGIN}/koleksi/${cat.id}` }]
        : []),
      {
        '@type': 'ListItem',
        position: cat ? 3 : 2,
        name: p.name,
        item: productUrl,
      },
    ],
  };

  const related = PRODUCTS.filter((other) => other.id !== p.id && other.category === p.category).slice(0, 4);

  const productHtml = `${PRERENDER_CSS}
<div class="sp-pr">
  ${PRERENDER_HEADER}
  <main class="sp-pr-wrap">
    <nav class="sp-pr-bc" aria-label="Breadcrumb">
      <a href="/">SCENTPLUS Official</a>
      ${cat ? ` / <a href="/koleksi/${escapeHtml(cat.id)}">${escapeHtml(cat.name)}</a>` : ''}
      / <span>${escapeHtml(p.name)}</span>
    </nav>
    <article class="sp-pr-pd">
      <div class="sp-pr-pd-img">
        <img src="${escapeHtml(p.image)}" alt="Parfum ${escapeHtml(p.name)} ${escapeHtml(p.line)} SCENTPLUS" />
      </div>
      <div>
        <h1>${escapeHtml(p.name)} — ${escapeHtml(p.line)}</h1>
        <p>${escapeHtml(p.description)}</p>
        <ul>
          <li>Kategori: ${escapeHtml(cat ? cat.name : p.category)} (${escapeHtml(p.gender)})</li>
          <li>Karakter Aroma: ${escapeHtml(p.scentFamily)}</li>
          <li>Cocok untuk: ${escapeHtml(p.occasion)}</li>
          <li>Ketahanan: ${escapeHtml(p.longevity)} · Sillage: ${escapeHtml(p.sillage)}</li>
          <li>Top Notes: ${escapeHtml(topNotes)}</li>
          <li>Middle Notes: ${escapeHtml(midNotes)}</li>
          <li>Base Notes: ${escapeHtml(baseNotes)}</li>
        </ul>
        <h2>Pilihan Ukuran &amp; Harga</h2>
        <ul>
          ${(p.variants || [])
            .map((v) => `<li>${escapeHtml(p.name)} ${escapeHtml(v.size)} — ${escapeHtml(formatIdr(v.price))}</li>`)
            .join('\n          ')}
        </ul>
      </div>
    </article>
    ${
      related.length > 0
        ? `<section class="sp-pr-sec"><h2>Varian Lain di ${escapeHtml(cat ? cat.name : 'SCENTPLUS')}</h2><ul class="sp-pr-cats">${related
            .map((r) => `<li><a href="/produk/${escapeHtml(r.id)}">${escapeHtml(r.name)} (${escapeHtml(r.line)})</a></li>`)
            .join('')}</ul></section>`
        : ''
    }
  </main>
</div>
`.trim();

  const outDir = path.join(DIST, 'produk', p.id);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(
    path.join(outDir, 'index.html'),
    replaceMetaAndInject(baseTemplate, {
      title,
      description,
      canonicalUrl: productUrl,
      ogType: 'product',
      ogTitle: title,
      ogDescription: description,
      ogImage: productImgUrl,
      extraJsonLd: [productSchema, breadcrumbSchema],
      rootHtml: productHtml,
    }),
    'utf8',
  );
}

// 3. Generate 5 Pre-rendered Category Pages (dist/koleksi/<id>/index.html)
for (const cat of CATEGORIES) {
  const catUrl = `${SITE_ORIGIN}/koleksi/${cat.id}`;
  const catProducts = PRODUCTS.filter((p) => p.category === cat.id);
  const title = `Koleksi ${cat.name} — Extrait de Parfum SCENTPLUS Official`;
  const description = `Jelajahi ${catProducts.length} varian parfum SCENTPLUS kategori ${cat.name} (${cat.subtitle}). Extrait de Parfum tahan lama 8-12 jam, pesan langsung via CS WhatsApp resmi.`.slice(
    0,
    160,
  );
  const catImgUrl = absUrl(cat.image);

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `Koleksi ${cat.name} SCENTPLUS`,
    description,
    url: catUrl,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: catProducts.length,
      itemListElement: catProducts.map((p, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: `${p.name} — ${p.line}`,
        url: `${SITE_ORIGIN}/produk/${p.id}`,
      })),
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SITE_ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: cat.name, item: catUrl },
    ],
  };

  const catHtml = `${PRERENDER_CSS}
<div class="sp-pr">
  ${PRERENDER_HEADER}
  <main class="sp-pr-wrap">
    <nav class="sp-pr-bc" aria-label="Breadcrumb"><a href="/">SCENTPLUS Official</a> / <span>${escapeHtml(cat.name)}</span></nav>
    <section class="sp-pr-bar">
      <h1>Koleksi ${escapeHtml(cat.name)} — SCENTPLUS Extrait de Parfum</h1>
      <p>${escapeHtml(cat.subtitle)}</p>
    </section>
    <section class="sp-pr-sec">
      <ul class="sp-pr-grid">
        ${catProducts
          .map((p) => {
            const { min } = getPriceBounds(p);
            return `<li class="sp-pr-card"><article><h3><a href="/produk/${escapeHtml(p.id)}">${escapeHtml(p.name)} (${escapeHtml(p.line)})</a></h3><p>${escapeHtml(p.description)}</p><p>${escapeHtml(p.scentFamily)} · ${escapeHtml(p.longevity)} · Mulai ${escapeHtml(formatIdr(min))}</p></article></li>`;
          })
          .join('\n        ')}
      </ul>
    </section>
  </main>
</div>
`.trim();

  const outDir = path.join(DIST, 'koleksi', cat.id);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(
    path.join(outDir, 'index.html'),
    replaceMetaAndInject(baseTemplate, {
      title,
      description,
      canonicalUrl: catUrl,
      ogType: 'website',
      ogTitle: title,
      ogDescription: description,
      ogImage: catImgUrl,
      extraJsonLd: [collectionSchema, breadcrumbSchema],
      rootHtml: catHtml,
    }),
    'utf8',
  );
}

// 4. Generate complete sitemap.xml (32 URLs: Home + 5 Categories + 26 Products)
const lastmod = todayWib();
const urls = [
  { loc: `${SITE_ORIGIN}/`, changefreq: 'daily', priority: '1.0' },
  ...CATEGORIES.map((c) => ({
    loc: `${SITE_ORIGIN}/koleksi/${c.id}`,
    changefreq: 'weekly',
    priority: '0.85',
  })),
  ...PRODUCTS.map((p) => ({
    loc: `${SITE_ORIGIN}/produk/${p.id}`,
    changefreq: 'weekly',
    priority: '0.8',
  })),
];

const sitemapXml =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls
    .map(
      (u) =>
        `  <url>\n` +
        `    <loc>${escapeHtml(u.loc)}</loc>\n` +
        `    <lastmod>${lastmod}</lastmod>\n` +
        `    <changefreq>${u.changefreq}</changefreq>\n` +
        `    <priority>${u.priority}</priority>\n` +
        `  </url>`,
    )
    .join('\n') +
  `\n</urlset>\n`;

fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemapXml, 'utf8');
fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

console.log(
  `[SEO Prerender] Selesai: 1 homepage + ${CATEGORIES.length} kategori + ${PRODUCTS.length} produk (${urls.length} URL di sitemap.xml).`,
);
