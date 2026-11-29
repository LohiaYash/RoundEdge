-- RoundEdge warranty and after-sales register.
create table if not exists public.project_warranties (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  vendor_id uuid references public.vendors(id) on delete set null,
  product_name text not null,
  warranty_start date not null default current_date,
  warranty_end date not null,
  certificate_path text,
  notes text,
  created_at timestamptz not null default now(),
  check (warranty_end >= warranty_start)
);
alter table public.project_warranties enable row level security;
create policy "admin project warranties" on public.project_warranties for all using(public.is_admin()) with check(public.is_admin());
create index if not exists project_warranties_expiry_idx on public.project_warranties(warranty_end, project_id);
