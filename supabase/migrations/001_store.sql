-- Apply in a new Supabase project. No production credentials included.
create table public.admin_roles (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.admin_roles enable row level security;
-- Only a trusted service role/SQL administrator can grant admin access.
revoke all on public.admin_roles from anon, authenticated;
create function public.is_admin() returns boolean language sql security definer stable
set search_path = public as $$ select exists(select 1 from public.admin_roles where user_id=auth.uid()); $$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

create table public.collections (id uuid primary key default gen_random_uuid(), name text not null, slug text unique not null, concept text, campaign_url text, description text, published boolean default false);
create table public.products (id uuid primary key default gen_random_uuid(),name text not null,slug text unique not null,category text not null,description text,composition text,measurements jsonb default '{}',images jsonb default '[]',model_url text,collection_id uuid references public.collections(id),price_cents integer not null check(price_cents>=0),old_price_cents integer check(old_price_cents>=0),published boolean default false);
create table public.variants (id uuid primary key default gen_random_uuid(),product_id uuid not null references public.products(id) on delete cascade,sku text unique not null,color text not null,size text not null,stock integer not null default 0 check(stock>=0),price_cents integer check(price_cents>=0),model_url text,images jsonb default '[]',unique(product_id,color,size));
create table public.orders (id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id),status text not null default 'pending' check(status in ('pending','paid','shipped','cancelled','refunded')),total_cents integer not null check(total_cents>=0),items jsonb not null,tracking_url text,created_at timestamptz not null default now());
create table public.favorites (user_id uuid references auth.users(id) on delete cascade,product_id uuid references public.products(id) on delete cascade,primary key(user_id,product_id));
alter table public.collections enable row level security;
alter table public.products enable row level security;
alter table public.variants enable row level security;
alter table public.orders enable row level security;
alter table public.favorites enable row level security;
create policy public_collections on public.collections for select to anon,authenticated using(published);
create policy public_products on public.products for select to anon,authenticated using(published);
create policy public_variants on public.variants for select to anon,authenticated using(exists(select 1 from public.products p where p.id=product_id and p.published));
create policy admin_collections on public.collections for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy admin_products on public.products for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy admin_variants on public.variants for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy own_orders on public.orders for select to authenticated using(user_id=auth.uid() or public.is_admin());
-- No client INSERT or UPDATE policy on orders. Creation/payment must run on server.
create policy own_favorites on public.favorites for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
insert into storage.buckets(id,name,public) values('catalog','catalog',true) on conflict do nothing;
create policy read_catalog_assets on storage.objects for select to anon,authenticated using(bucket_id='catalog');
create policy admin_catalog_assets on storage.objects for all to authenticated using(bucket_id='catalog' and public.is_admin()) with check(bucket_id='catalog' and public.is_admin());
