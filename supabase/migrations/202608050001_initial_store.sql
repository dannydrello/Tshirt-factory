-- T-Shirt Factory database, security, and storage foundation.
create extension if not exists pgcrypto;

create type public.app_role as enum ('customer', 'admin');
create type public.order_status as enum ('Pending Payment', 'Payment Verified', 'Artwork Verified', 'In Production', 'Quality Check', 'Shipped', 'Delivered', 'Cancelled');
create type public.payment_status as enum ('Pending', 'Paid', 'Failed');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  phone text,
  avatar_url text,
  role public.app_role not null default 'customer',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.categories (
  id text primary key,
  name text not null,
  description text not null default '',
  image_url text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.products (
  id text primary key,
  category_id text not null references public.categories(id),
  name text not null,
  slug text not null unique,
  description text not null default '',
  fabric_info text not null default '',
  price numeric(12,2) not null check (price >= 0),
  original_price numeric(12,2) check (original_price >= 0),
  images jsonb not null default '[]',
  colors jsonb not null default '[]',
  sizes jsonb not null default '[]',
  material text not null,
  style text not null,
  target_audience text not null check (target_audience in ('Adult', 'Children')),
  customizable boolean not null default false,
  is_featured boolean not null default false,
  is_new boolean not null default false,
  is_best_seller boolean not null default false,
  rating numeric(2,1) not null default 0,
  review_count integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products(id) on delete cascade,
  sku text not null unique,
  color text not null,
  color_hex text not null,
  size text not null,
  stock integer not null default 0 check (stock >= 0)
);

create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  address_data jsonb not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.saved_designs (
  id text primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  design_data jsonb not null,
  preview_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid references public.profiles(id) on delete set null,
  shipping_address jsonb not null,
  shipping_method text not null check (shipping_method in ('home-delivery', 'pickup')),
  shipping_cost numeric(12,2) not null default 0,
  subtotal numeric(12,2) not null,
  discount_amount numeric(12,2) not null default 0,
  coupon_code text,
  grand_total numeric(12,2) not null,
  payment_method text not null,
  payment_reference text,
  payment_status public.payment_status not null default 'Pending',
  status public.order_status not null default 'Pending Payment',
  estimated_delivery_date text,
  bank_receipt_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text references public.products(id) on delete set null,
  item_snapshot jsonb not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12,2) not null,
  total_price numeric(12,2) not null
);

create table public.wishlists (
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id text not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create table public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  discount_type text not null check (discount_type in ('percentage', 'fixed')),
  discount_value numeric(12,2) not null check (discount_value >= 0),
  min_spend numeric(12,2),
  is_active boolean not null default true,
  expires_at timestamptz
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    case when lower(coalesce(new.email, '')) = 'factorytshirt100@gmail.com'
      then 'admin'::public.app_role else 'customer'::public.app_role end
  );
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.addresses enable row level security;
alter table public.saved_designs enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.wishlists enable row level security;
alter table public.coupons enable row level security;

create policy "public reads categories" on public.categories for select using (is_active or public.is_admin());
create policy "public reads products" on public.products for select using (is_active or public.is_admin());
create policy "public reads variants" on public.product_variants for select using (true);
create policy "admins manage categories" on public.categories for all using (public.is_admin()) with check (public.is_admin());
create policy "admins manage products" on public.products for all using (public.is_admin()) with check (public.is_admin());
create policy "admins manage variants" on public.product_variants for all using (public.is_admin()) with check (public.is_admin());

create policy "users read profiles" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "users update profile" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy "admins update profiles" on public.profiles for update using (public.is_admin()) with check (public.is_admin());
create policy "users manage addresses" on public.addresses for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "users manage designs" on public.saved_designs for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "users manage wishlist" on public.wishlists for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "users read orders" on public.orders for select using (user_id = auth.uid() or public.is_admin());
create policy "users create orders" on public.orders for insert to authenticated with check (user_id = auth.uid());
create policy "admins update orders" on public.orders for update using (public.is_admin()) with check (public.is_admin());
create policy "users read order items" on public.order_items for select using (
  exists (select 1 from public.orders where orders.id = order_items.order_id and (orders.user_id = auth.uid() or public.is_admin()))
);
create policy "users create order items" on public.order_items for insert to authenticated with check (
  exists (select 1 from public.orders where orders.id = order_items.order_id and orders.user_id = auth.uid())
);
create policy "public reads coupons" on public.coupons for select using (is_active or public.is_admin());
create policy "admins manage coupons" on public.coupons for all using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true), ('design-artwork', 'design-artwork', false)
on conflict (id) do nothing;

create policy "public reads product images" on storage.objects for select using (bucket_id = 'product-images');
create policy "admins manage product images" on storage.objects for all
using (bucket_id = 'product-images' and public.is_admin())
with check (bucket_id = 'product-images' and public.is_admin());
create policy "users read artwork" on storage.objects for select using (
  bucket_id = 'design-artwork' and (storage.foldername(name))[1] = auth.uid()::text
);
create policy "users upload artwork" on storage.objects for insert to authenticated with check (
  bucket_id = 'design-artwork' and (storage.foldername(name))[1] = auth.uid()::text
);
create policy "users update artwork" on storage.objects for update using (
  bucket_id = 'design-artwork' and (storage.foldername(name))[1] = auth.uid()::text
) with check (bucket_id = 'design-artwork' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "users delete artwork" on storage.objects for delete using (
  bucket_id = 'design-artwork' and (storage.foldername(name))[1] = auth.uid()::text
);
