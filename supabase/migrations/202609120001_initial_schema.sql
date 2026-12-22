-- Rt Imports — schema inicial, RLS, storage e configurações.
create extension if not exists pgcrypto;

create table if not exists public.admin_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  category text not null check (category in ('Amadeirados','Frescos','Florais','Orientais','Doces','Cítricos')),
  price numeric(10,2) not null check (price >= 0),
  promotional_price numeric(10,2) check (promotional_price is null or promotional_price >= 0),
  short_description text not null default '', description text not null default '',
  fabric text not null default '', composition text not null default '', thread_type text not null default '',
  gsm text not null default '', fit text not null default '', printing_method text not null default '',
  finish text not null default '', technical_notes text not null default '', care_instructions text not null default '',
  observations text not null default '', active boolean not null default true, sort_order integer not null default 0,
  main_image_url text not null default '', main_image_alt text not null default '',
  original_image_url text, processed_image_url text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(), product_id uuid not null references public.products(id) on delete cascade,
  image_url text not null, alt_text text not null default '', sort_order integer not null default 0
);
create table if not exists public.product_colors (
  id uuid primary key default gen_random_uuid(), product_id uuid not null references public.products(id) on delete cascade,
  name text not null, hex text check (hex is null or hex ~ '^#[0-9A-Fa-f]{6}$'), sort_order integer not null default 0
);
create table if not exists public.product_sizes (
  id uuid primary key default gen_random_uuid(), product_id uuid not null references public.products(id) on delete cascade,
  name text not null, sort_order integer not null default 0
);
create table if not exists public.product_measurements (
  id uuid primary key default gen_random_uuid(), product_id uuid not null references public.products(id) on delete cascade,
  size text not null, width numeric(8,2) not null check (width >= 0), length numeric(8,2) not null check (length >= 0),
  extra jsonb not null default '{}'::jsonb, sort_order integer not null default 0
);
create table if not exists public.catalog_settings (
  id smallint primary key default 1 check (id = 1), brand_name text not null default 'Rt Imports', logo_url text,
  subtitle text not null default '', institutional_text text not null default '', whatsapp text, instagram text,
  whatsapp_message text not null default 'Olá! Gostaria de saber mais sobre o perfume {produto}.', footer_text text not null default '',
  show_colors boolean not null default true, show_measurements boolean not null default true,
  show_technical_sheet boolean not null default true, updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at() returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end; $$;
drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at before update on public.products for each row execute function public.set_updated_at();
drop trigger if exists settings_set_updated_at on public.catalog_settings;
create trigger settings_set_updated_at before update on public.catalog_settings for each row execute function public.set_updated_at();

create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admin_profiles where user_id = auth.uid());
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

alter table public.admin_profiles enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_colors enable row level security;
alter table public.product_sizes enable row level security;
alter table public.product_measurements enable row level security;
alter table public.catalog_settings enable row level security;

-- As políticas não aceitam `create policy if not exists`. Removê-las antes
-- permite retomar com segurança uma execução parcial desta migração.
drop policy if exists "admin reads own profile" on public.admin_profiles;
drop policy if exists "public reads active products" on public.products;
drop policy if exists "admins manage products" on public.products;
drop policy if exists "public reads images of active products" on public.product_images;
drop policy if exists "admins manage product images" on public.product_images;
drop policy if exists "public reads colors of active products" on public.product_colors;
drop policy if exists "admins manage product colors" on public.product_colors;
drop policy if exists "public reads sizes of active products" on public.product_sizes;
drop policy if exists "admins manage product sizes" on public.product_sizes;
drop policy if exists "public reads measurements of active products" on public.product_measurements;
drop policy if exists "admins manage product measurements" on public.product_measurements;
drop policy if exists "public reads catalog settings" on public.catalog_settings;
drop policy if exists "admins manage catalog settings" on public.catalog_settings;

create policy "admin reads own profile" on public.admin_profiles for select to authenticated using (user_id = auth.uid());
create policy "public reads active products" on public.products for select to anon, authenticated using (active or public.is_admin());
create policy "admins manage products" on public.products for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "public reads images of active products" on public.product_images for select to anon, authenticated using (exists (select 1 from public.products p where p.id = product_id and (p.active or public.is_admin())));
create policy "admins manage product images" on public.product_images for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "public reads colors of active products" on public.product_colors for select to anon, authenticated using (exists (select 1 from public.products p where p.id = product_id and (p.active or public.is_admin())));
create policy "admins manage product colors" on public.product_colors for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "public reads sizes of active products" on public.product_sizes for select to anon, authenticated using (exists (select 1 from public.products p where p.id = product_id and (p.active or public.is_admin())));
create policy "admins manage product sizes" on public.product_sizes for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "public reads measurements of active products" on public.product_measurements for select to anon, authenticated using (exists (select 1 from public.products p where p.id = product_id and (p.active or public.is_admin())));
create policy "admins manage product measurements" on public.product_measurements for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "public reads catalog settings" on public.catalog_settings for select to anon, authenticated using (true);
create policy "admins manage catalog settings" on public.catalog_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('product-images', 'product-images', true, 12582912, array['image/jpeg','image/png','image/webp']),
  ('brand-assets', 'brand-assets', true, 5242880, array['image/jpeg','image/png','image/webp','image/svg+xml'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "public reads catalog assets" on storage.objects;
drop policy if exists "admins upload catalog assets" on storage.objects;
drop policy if exists "admins update catalog assets" on storage.objects;
drop policy if exists "admins delete catalog assets" on storage.objects;
create policy "public reads catalog assets" on storage.objects for select to anon, authenticated using (bucket_id in ('product-images','brand-assets'));
create policy "admins upload catalog assets" on storage.objects for insert to authenticated with check (bucket_id in ('product-images','brand-assets') and public.is_admin());
create policy "admins update catalog assets" on storage.objects for update to authenticated using (bucket_id in ('product-images','brand-assets') and public.is_admin()) with check (bucket_id in ('product-images','brand-assets') and public.is_admin());
create policy "admins delete catalog assets" on storage.objects for delete to authenticated using (bucket_id in ('product-images','brand-assets') and public.is_admin());

insert into public.catalog_settings (id, brand_name, whatsapp, show_colors, show_measurements)
values (1, 'Rt Imports', '5528999482887', false, false)
on conflict (id) do nothing;
