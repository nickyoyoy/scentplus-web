-- SCENTPLUS Official Storefront & Admin Panel Schema (Dokploy Supabase PostgreSQL)
-- Jalankan seluruh script ini di SQL Editor Supabase Studio Dokploy Anda.

-- 1. Tabel Produk Katalog
create table if not exists public.products (
  id text primary key,
  name text not null,
  line text default 'Extrait de Parfum',
  gender text default 'Unisex',
  category text not null default 'flagship',
  scent_family text,
  occasion text,
  longevity text,
  sillage text,
  description text,
  notes jsonb default '{"top":[], "middle":[], "base":[]}'::jsonb,
  image_url text,
  shopee_url text,
  tiktok_url text,
  variants jsonb default '[]'::jsonb,
  sections jsonb default '["featured"]'::jsonb,
  is_active boolean default true,
  stock_status text default 'available', -- 'available', 'preorder', 'soldout'
  sort_order int default 0,
  updated_at timestamp with time zone default timezone('utc'::text, now()),
  created_at timestamp with time zone default timezone('utc'::text, now())
);

alter table public.products
  add column if not exists shopee_url text,
  add column if not exists tiktok_url text;

-- 2. Tabel Orders / Lead Recovery WACommerce
create table if not exists public.orders (
  id uuid default gen_random_uuid() primary key,
  order_code text not null,
  customer_name text not null,
  customer_phone text not null,
  customer_address text,
  customer_notes text,
  items jsonb not null default '[]'::jsonb,
  subtotal numeric not null default 0,
  discount numeric default 0,
  total numeric not null default 0,
  promo_code text,
  status text default 'redirected_wa', -- 'pending', 'redirected_wa', 'confirmed', 'completed', 'cancelled'
  assigned_cs text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- 3. Tabel Pengaturan Toko & Promo (Single Row Key-Value)
create table if not exists public.store_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- 4. Tabel Analitik Parfum Favorit (Wishlist Tracking: add / remove)
create table if not exists public.favorite_events (
  id uuid default gen_random_uuid() primary key,
  product_id text not null,
  product_name text not null,
  action text not null default 'add', -- 'add' | 'remove'
  created_at timestamp with time zone default timezone('utc'::text, now())
);

alter table public.favorite_events
  add column if not exists action text not null default 'add';

-- ==========================================
-- GRANT HAK AKSES API (Data API Roles)
-- ==========================================
grant usage on schema public to anon, authenticated;
grant select on public.products, public.store_settings to anon, authenticated;
grant insert on public.orders, public.favorite_events to anon, authenticated;
grant all on public.products, public.orders, public.store_settings, public.favorite_events to authenticated;

-- ==========================================
-- ROW LEVEL SECURITY (RLS) - WAJIB AKTIF
-- ==========================================
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.store_settings enable row level security;
alter table public.favorite_events enable row level security;

-- PRODUCTS: Publik hanya bisa baca produk aktif; Admin login bisa full CRUD
drop policy if exists "Public read active products" on public.products;
create policy "Public read active products"
  on public.products for select
  using (is_active = true);

drop policy if exists "Admin full access products" on public.products;
create policy "Admin full access products"
  on public.products for all
  to authenticated
  using (true)
  with check (true);

-- ORDERS: Publik hanya bisa kirim pesanan baru (INSERT); hanya Admin login yang bisa baca/ubah/hapus
drop policy if exists "Public insert checkout lead" on public.orders;
create policy "Public insert checkout lead"
  on public.orders for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Admin manage orders" on public.orders;
create policy "Admin manage orders"
  on public.orders for all
  to authenticated
  using (true)
  with check (true);

-- STORE SETTINGS: Publik bisa baca promo & kontak; hanya Admin login yang bisa ubah
drop policy if exists "Public read store settings" on public.store_settings;
create policy "Public read store settings"
  on public.store_settings for select
  using (true);

drop policy if exists "Admin manage store settings" on public.store_settings;
create policy "Admin manage store settings"
  on public.store_settings for all
  to authenticated
  using (true)
  with check (true);

-- FAVORITE EVENTS: Publik hanya bisa mencatat klik favorit (INSERT); hanya Admin login yang bisa baca analitik
drop policy if exists "Public insert favorite event" on public.favorite_events;
create policy "Public insert favorite event"
  on public.favorite_events for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Admin read favorite events" on public.favorite_events;
create policy "Admin read favorite events"
  on public.favorite_events for all
  to authenticated
  using (true)
  with check (true);

-- ==========================================
-- PROTEKSI ANTI-SPAM & VALIDASI DATA DASAR
alter table public.orders
  drop constraint if exists orders_valid_name_len,
  add constraint orders_valid_name_len check (char_length(trim(customer_name)) between 2 and 120),
  drop constraint if exists orders_valid_phone_len,
  add constraint orders_valid_phone_len check (char_length(trim(customer_phone)) between 8 and 25),
  drop constraint if exists orders_valid_total,
  add constraint orders_valid_total check (total >= 0 and subtotal >= 0);

alter table public.favorite_events
  drop constraint if exists favorite_events_valid_action,
  add constraint favorite_events_valid_action check (action in ('add', 'remove')),
  drop constraint if exists favorite_events_valid_product_id,
  add constraint favorite_events_valid_product_id check (char_length(trim(product_id)) between 1 and 100);

-- SUPABASE STORAGE BUCKET UNTUK FOTO PRODUK
-- ==========================================
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read product images" on storage.objects;
create policy "Public read product images"
  on storage.objects for select
  using (bucket_id = 'product-images');

drop policy if exists "Admin upload product images" on storage.objects;
create policy "Admin upload product images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images');

drop policy if exists "Admin update product images" on storage.objects;
create policy "Admin update product images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'product-images');

-- ==========================================
-- 5. Tabel Klaim Free Vial 5ml (CDP Leads)
-- ==========================================
create table if not exists public.sample_claims (
  id uuid default gen_random_uuid() primary key,
  full_name text not null check (char_length(trim(full_name)) between 2 and 120),
  phone text not null check (char_length(trim(phone)) between 8 and 25),
  social_handle text not null check (char_length(trim(social_handle)) between 2 and 100),
  preferred_scent text,
  status text default 'new',
  created_at timestamp with time zone default timezone('utc'::text, now())
);

grant insert on public.sample_claims to anon, authenticated;
grant all on public.sample_claims to authenticated;

alter table public.sample_claims enable row level security;

drop policy if exists "Public insert sample claim" on public.sample_claims;
create policy "Public insert sample claim"
  on public.sample_claims for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Admin manage sample claims" on public.sample_claims;
create policy "Admin manage sample claims"
  on public.sample_claims for all
  to authenticated
  using (true)
  with check (true);


