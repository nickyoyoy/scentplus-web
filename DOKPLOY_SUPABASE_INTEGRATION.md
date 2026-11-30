# Panduan Integrasi Dokploy Supabase // SCENTPLUS Web

Dokumen pengingat dan panduan langkah integrasi backend Supabase self-hosted di Dokploy untuk website resmi SCENTPLUS.

---

## 1. Langkah Deploy di Dashboard Dokploy
1. Buka dashboard Dokploy -> **Create from Template**.
2. Cari template: `supa`.
3. Pilih template **SupaBase** dengan tag **`dokploy >= 0.22.5`**.
4. Klik **Create**.
5. Konfigurasi Domain / Subdomain:
   - Pasang domain utama API (contoh: `api.scentplus.com` atau `supabase.domainkamu.com`).
   - Dokploy otomatis mengaktifkan SSL (HTTPS) via Traefik.
6. Catat kredensial yang dihasilkan di Dokploy:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY` (Public Client Key)
   - `SUPABASE_SERVICE_ROLE_KEY` (Server Only / Secret)

---

## 2. Struktur Tabel Database (PostgreSQL)

### A. Tabel `products`
```sql
create table public.products (
  id text primary key,
  name text not null,
  line text default 'Extrait de Parfum',
  gender text default 'Unisex',
  category text not null,
  scent_family text,
  occasion text,
  longevity text,
  sillage text,
  description text,
  notes jsonb default '{"top":[], "middle":[], "base":[]}'::jsonb,
  image_url text,
  variants jsonb default '[]'::jsonb,
  is_active boolean default true,
  stock_status text default 'available', -- 'available', 'preorder', 'soldout'
  sort_order int default 0,
  created_at timestamp with time zone default timezone('utc'::text, now())
);
```

### B. Tabel `orders` (Abandoned Lead Recovery & Order Logs)
```sql
create table public.orders (
  id uuid default gen_random_uuid() primary key,
  order_code text not null,
  customer_name text not null,
  customer_phone text not null,
  customer_city text,
  customer_address text,
  items jsonb not null,
  subtotal numeric not null,
  discount numeric default 0,
  total numeric not null,
  promo_code text,
  status text default 'pending', -- 'pending', 'redirected_wa', 'confirmed', 'completed', 'cancelled'
  assigned_cs text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);
```

### C. Tabel `cs_rotator` (WhatsApp Load Balancer)
```sql
create table public.cs_rotator (
  id serial primary key,
  cs_name text not null,
  phone_number text not null, -- format: 628xxxx
  is_active boolean default true,
  weight int default 1,
  last_assigned_at timestamp with time zone default timezone('utc'::text, now())
);
```

---

## 3. Langkah Sambungkan ke Frontend React SCENTPLUS
1. Buat file `.env` di root project:
   ```env
   VITE_SUPABASE_URL=https://supabase.domainkamu.com
   VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
   ```
2. Install client SDK:
   ```bash
   npm.cmd install @supabase/supabase-js
   ```
3. Hubungkan data katalog produk agar dinamis (bisa diedit tim admin dari Supabase Studio tanpa perlu deploy ulang).
4. Rekam data pembeli sebelum *redirect* ke WhatsApp CS agar tim marketing punya *database lead* yang tidak hilang.
