-- Surprano Pimp Shop database. Run once in Supabase: SQL Editor > New query > paste > Run.

create table public.delivery_zones (
  id text primary key,
  name text not null,
  fee integer not null check (fee >= 0),      -- naira, covers pickup and return
  active boolean not null default true,
  sort integer not null default 0
);

-- PROVISIONAL FEES: confirm before launch. Edit them later in Table Editor > delivery_zones.
insert into public.delivery_zones (id, name, fee, sort) values
  ('mainland-central', 'Yaba, Surulere, Ebute Metta, Mushin', 3000, 1),
  ('mainland-north', 'Ikeja, Maryland, Gbagada, Ogudu, Ketu', 3500, 2),
  ('mainland-west', 'Festac, Isolo, Egbeda, Ipaja, Agege', 4000, 3),
  ('island', 'Lagos Island, Ikoyi, Victoria Island', 4500, 4),
  ('lekki-ajah', 'Lekki, Ajah, Sangotedo', 5500, 5),
  ('outer', 'Ikorodu, Badagry, Epe', 7000, 6);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique default 'SPS-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  user_id uuid not null references auth.users (id),
  customer_name text not null default '',
  customer_email text not null,
  phone text not null,
  delivery_method text not null check (delivery_method in ('dropoff', 'pickup')),
  zone_name text,
  address text not null default '',
  design_total integer not null check (design_total > 0),
  delivery_fee integer not null default 0 check (delivery_fee >= 0),
  total integer not null check (total = design_total + delivery_fee),
  status text not null default 'awaiting_payment'
    check (status in ('awaiting_payment', 'paid', 'received', 'with_designer', 'finishing', 'ready', 'completed')),
  payment_reference text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.orders (user_id, created_at desc);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  item_type text not null,
  note text not null default '',
  design_id text not null,
  technique text not null check (technique in ('tie-dye', 'batik')),
  price integer not null check (price > 0),
  photo_path text not null
);
create index on public.order_items (order_id);

-- Customers can read their own orders. Nobody can write from the browser: orders are created by the
-- checkout function and marked paid by the Paystack webhook.
alter table public.delivery_zones enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
revoke all on public.delivery_zones, public.orders, public.order_items from anon, authenticated;
grant select on public.delivery_zones, public.orders, public.order_items to authenticated;
grant all on public.delivery_zones, public.orders, public.order_items to service_role;

create policy "signed-in customers see zones" on public.delivery_zones for select to authenticated using (true);
create policy "customers see own orders" on public.orders for select to authenticated using (user_id = (select auth.uid()));
create policy "customers see own items" on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid())));

-- Private photo storage. Each customer can only use a folder named after their own id.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('clothes', 'clothes', false, 5242880, array['image/jpeg']);
create policy "customers add own photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'clothes' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "customers replace own photos" on storage.objects for update to authenticated
  using (bucket_id = 'clothes' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'clothes' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "customers see own photos" on storage.objects for select to authenticated
  using (bucket_id = 'clothes' and (storage.foldername(name))[1] = (select auth.uid())::text);
