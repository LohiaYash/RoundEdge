-- RoundEdge company profile
-- Stores owner-maintained business information for internal documents and operations.

create table if not exists public.company_profile (
  id boolean primary key default true check (id),
  legal_name text,
  registration_type text,
  gstin text,
  pan text,
  registered_address text,
  billing_address text,
  official_email text,
  official_phone text,
  website text,
  updated_at timestamptz not null default now()
);

alter table public.company_profile enable row level security;

drop policy if exists "admin manages company profile" on public.company_profile;
create policy "admin manages company profile"
  on public.company_profile
  for all
  using (public.is_admin())
  with check (public.is_admin());

drop trigger if exists company_profile_updated_at on public.company_profile;
create trigger company_profile_updated_at
  before update on public.company_profile
  for each row execute function public.set_updated_at();
