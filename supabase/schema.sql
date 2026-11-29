-- Run this file in Supabase Dashboard → SQL Editor.
create extension if not exists "pgcrypto";

create table if not exists public.admin_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.consultation_requests (
  id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(),
  name text not null check (char_length(name) >= 2), phone text not null, email text not null,
  service text not null, message text, status text not null default 'new' check (status in ('new','contacted','converted','closed'))
);
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  name text not null, client_name text not null, location text, status text not null default 'planning' check (status in ('planning','design','execution','handover','complete')),
  progress integer not null default 0 check (progress between 0 and 100), budget numeric(12,2)
);
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), project_id uuid not null references public.projects(id) on delete restrict,
  amount numeric(12,2) not null check (amount > 0), payment_date date not null default current_date, method text not null, notes text, receipt_number text unique not null
);
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as $$ select exists (select 1 from public.admin_profiles where id = auth.uid() and is_admin = true) $$;
create or replace function public.set_updated_at() returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end; $$;
drop trigger if exists projects_updated_at on public.projects;
create trigger projects_updated_at before update on public.projects for each row execute function public.set_updated_at();

alter table public.admin_profiles enable row level security;
alter table public.consultation_requests enable row level security;
alter table public.projects enable row level security;
alter table public.payments enable row level security;
create policy "admin profile visible to owner" on public.admin_profiles for select using (auth.uid() = id);
create policy "anyone can create consultation" on public.consultation_requests for insert with check (true);
create policy "admins manage consultations" on public.consultation_requests for all using (public.is_admin()) with check (public.is_admin());
create policy "admins manage projects" on public.projects for all using (public.is_admin()) with check (public.is_admin());
create policy "admins manage payments" on public.payments for all using (public.is_admin()) with check (public.is_admin());

-- After creating the owner's email/password user in Authentication → Users, run this once:
-- insert into public.admin_profiles (id, is_admin) values ('PASTE-OWNER-USER-UUID-HERE', true);
