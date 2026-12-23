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

const homeSemanticHtml = `
<main>
  <header>
    <h1>SCENTPLUS Official Store — Extrait de Parfum &amp; Koleksi Aroma Khas</h1>
    <p>${escapeHtml(STORE_CONFIG.tagline)}</p>
    <nav aria-label="Kategori Koleksi">
      <ul>
        ${CATEGORIES.map(
          (c) =>
            `<li><a href="/koleksi/${escapeHtml(c.id)}">${escapeHtml(c.name)} — ${escapeHtml(c.subtitle)}</a></li>`,
        ).join('\n        ')}
      </ul>
    </nav>
  </header>
  <section aria-label="Katalog Produk SCENTPLUS">
    <h2>Koleksi Extrait de Parfum SCENTPLUS</h2>
    <ul>
      ${PRODUCTS.map((p) => {
        const { min } = getPriceBounds(p);
        const sizes = (p.variants || []).map((v) => v.size).join(', ');
        return `<li><article><h3><a href="/produk/${escapeHtml(p.id)}">${escapeHtml(p.name)} (${escapeHtml(p.line)})</a></h3><p>${escapeHtml(p.description)}</p><p>Aroma: ${escapeHtml(p.scentFamily)} · Ketahanan: ${escapeHtml(p.longevity)} · Ukuran: ${escapeHtml(sizes)} · Mulai ${escapeHtml(formatIdr(min))}</p></article></li>`;
      }).join('\n      ')}
    </ul>
  </section>
</main>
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

  const productHtml = `
<main>
  <nav aria-label="Breadcrumb">
    <a href="/">SCENTPLUS Official</a>
    ${cat ? ` / <a href="/koleksi/${escapeHtml(cat.id)}">${escapeHtml(cat.name)}</a>` : ''}
    / <span>${escapeHtml(p.name)}</span>
  </nav>
  <article>
    <h1>${escapeHtml(p.name)} — ${escapeHtml(p.line)}</h1>
    <p>${escapeHtml(p.description)}</p>
    <img src="${escapeHtml(p.image)}" alt="Parfum ${escapeHtml(p.name)} ${escapeHtml(p.line)} SCENTPLUS" />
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
        .join('\n      ')}
    </ul>
    ${
      related.length > 0
        ? `<section><h2>Varian Lain di ${escapeHtml(cat ? cat.name : 'SCENTPLUS')}</h2><ul>${related
            .map((r) => `<li><a href="/produk/${escapeHtml(r.id)}">${escapeHtml(r.name)} (${escapeHtml(r.line)})</a></li>`)
            .join('')}</ul></section>`
        : ''
    }
  </article>
</main>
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

  const catHtml = `
<main>
  <nav aria-label="Breadcrumb"><a href="/">SCENTPLUS Official</a> / <span>${escapeHtml(cat.name)}</span></nav>
  <h1>Koleksi ${escapeHtml(cat.name)} — SCENTPLUS Extrait de Parfum</h1>
  <p>${escapeHtml(cat.subtitle)}</p>
  <ul>
    ${catProducts
      .map((p) => {
        const { min } = getPriceBounds(p);
        return `<li><article><h2><a href="/produk/${escapeHtml(p.id)}">${escapeHtml(p.name)} (${escapeHtml(p.line)})</a></h2><p>${escapeHtml(p.description)}</p><p>${escapeHtml(p.scentFamily)} · ${escapeHtml(p.longevity)} · Mulai ${escapeHtml(formatIdr(min))}</p></article></li>`;
      })
      .join('\n    ')}
  </ul>
</main>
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
