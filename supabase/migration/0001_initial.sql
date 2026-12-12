-- This is the initial schema already applied in the Supabase SQL Editor.
create extension if not exists pgcrypto;
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);
create table if not exists public.practice_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  instrument text not null check (instrument ~ '^[A-Z0-9_/-]{2,24}$'),
  side text not null check (side in ('buy','sell')),
  order_type text not null check (order_type in ('market','limit')),
  quantity numeric(24,8) not null check (quantity > 0 and quantity <= 100000000),
  reference_price numeric(24,8),
  status text not null default 'recorded' check (status in ('recorded','cancelled')),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.practice_orders enable row level security;
create policy "profile_select_self" on public.profiles for select to authenticated using (auth.uid() = id);
create policy "profile_update_self" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
create policy "orders_select_self" on public.practice_orders for select to authenticated using (auth.uid() = user_id);
create or replace function public.create_profile_for_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin insert into public.profiles(id) values(new.id) on conflict(id) do nothing; return new; end; $$;
drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile after insert on auth.users for each row execute procedure public.create_profile_for_user();
revoke all on public.profiles from anon;
revoke all on public.practice_orders from anon;
grant select, update on public.profiles to authenticated;
grant select on public.practice_orders to authenticated;
