create extension if not exists pgcrypto;

do $$
begin
  create type public.order_status as enum (
    'UNPAID',
    'PAID',
    'READY',
    'PICKED_UP',
    'CANCELED'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.payment_status as enum (
    'CREATED',
    'PENDING',
    'PAID',
    'FAILED',
    'EXPIRED'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.slot_status as enum ('OPEN', 'FULL', 'CLOSED');
exception
  when duplicate_object then null;
end $$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key,
  email text not null unique,
  full_name text not null,
  role text not null default 'ADMIN',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.stores (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references public.profiles(id),
  name text not null,
  slug text not null unique,
  description text not null,
  address text not null,
  pickup_instructions text not null,
  whatsapp text not null,
  banner_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  name text not null,
  price_cents integer not null check (price_cents >= 0),
  description text not null,
  image_url text,
  daily_quota integer not null check (daily_quota >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.pickup_slots (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  date date not null,
  start_time time not null,
  end_time time not null,
  capacity integer not null check (capacity > 0),
  reserved_count integer not null default 0 check (reserved_count >= 0 and reserved_count <= capacity),
  status public.slot_status not null default 'OPEN',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  slot_id uuid not null references public.pickup_slots(id),
  customer_name text not null,
  customer_whatsapp text not null,
  notes text,
  total_cents integer not null check (total_cents >= 0),
  status public.order_status not null default 'UNPAID',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id),
  name_snapshot text not null,
  price_cents_snapshot integer not null check (price_cents_snapshot >= 0),
  quantity integer not null check (quantity > 0)
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders(id) on delete cascade,
  provider text not null,
  provider_payment_id text not null unique,
  payment_url text not null,
  status public.payment_status not null default 'CREATED',
  raw_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.pickup_tickets (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders(id) on delete cascade,
  code text not null unique,
  qr_payload text not null,
  used_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_products_store_active
  on public.products(store_id, is_active);

create index if not exists idx_pickup_slots_store_schedule
  on public.pickup_slots(store_id, date, start_time);

create index if not exists idx_orders_store_status_created
  on public.orders(store_id, status, created_at desc);

create index if not exists idx_order_items_order_id
  on public.order_items(order_id);

create index if not exists idx_payments_status
  on public.payments(status);

drop trigger if exists trg_profiles_set_updated_at on public.profiles;
create trigger trg_profiles_set_updated_at
before update on public.profiles
for each row
execute function public.set_updated_at();

drop trigger if exists trg_stores_set_updated_at on public.stores;
create trigger trg_stores_set_updated_at
before update on public.stores
for each row
execute function public.set_updated_at();

drop trigger if exists trg_products_set_updated_at on public.products;
create trigger trg_products_set_updated_at
before update on public.products
for each row
execute function public.set_updated_at();

drop trigger if exists trg_pickup_slots_set_updated_at on public.pickup_slots;
create trigger trg_pickup_slots_set_updated_at
before update on public.pickup_slots
for each row
execute function public.set_updated_at();

drop trigger if exists trg_orders_set_updated_at on public.orders;
create trigger trg_orders_set_updated_at
before update on public.orders
for each row
execute function public.set_updated_at();

drop trigger if exists trg_payments_set_updated_at on public.payments;
create trigger trg_payments_set_updated_at
before update on public.payments
for each row
execute function public.set_updated_at();

create or replace function public.reserve_pickup_slot(
  p_slot_id uuid,
  p_increment integer default 1
)
returns boolean
language plpgsql
as $$
begin
  if p_increment < 1 then
    raise exception 'p_increment must be >= 1';
  end if;

  update public.pickup_slots
  set
    reserved_count = reserved_count + p_increment,
    status = case
      when reserved_count + p_increment >= capacity then 'FULL'::public.slot_status
      else 'OPEN'::public.slot_status
    end,
    updated_at = timezone('utc', now())
  where id = p_slot_id
    and status <> 'CLOSED'
    and reserved_count + p_increment <= capacity;

  return found;
end;
$$;

create or replace function public.release_pickup_slot(
  p_slot_id uuid,
  p_decrement integer default 1
)
returns boolean
language plpgsql
as $$
begin
  if p_decrement < 1 then
    raise exception 'p_decrement must be >= 1';
  end if;

  update public.pickup_slots
  set
    reserved_count = reserved_count - p_decrement,
    status = case
      when reserved_count - p_decrement < capacity then 'OPEN'::public.slot_status
      else status
    end,
    updated_at = timezone('utc', now())
  where id = p_slot_id
    and reserved_count - p_decrement >= 0;

  return found;
end;
$$;
