-- Isolated portal links. Create links only from a protected admin/server workflow.
alter table public.projects add column if not exists client_id uuid references public.clients(id) on delete set null;
create index if not exists projects_client_idx on public.projects(client_id);
create table if not exists public.client_user_links (user_id uuid primary key references auth.users(id) on delete cascade, client_id uuid not null unique references public.clients(id) on delete cascade, created_at timestamptz not null default now());
create table if not exists public.vendor_user_links (user_id uuid primary key references auth.users(id) on delete cascade, vendor_id uuid not null unique references public.vendors(id) on delete cascade, created_at timestamptz not null default now());
alter table public.client_user_links enable row level security;
alter table public.vendor_user_links enable row level security;
create policy "owner manages client links" on public.client_user_links for all using(public.is_admin()) with check(public.is_admin());
create policy "client reads own link" on public.client_user_links for select using(auth.uid()=user_id);
create policy "owner manages vendor links" on public.vendor_user_links for all using(public.is_admin()) with check(public.is_admin());
create policy "vendor reads own link" on public.vendor_user_links for select using(auth.uid()=user_id);
create index if not exists client_link_client_idx on public.client_user_links(client_id);
create index if not exists vendor_link_vendor_idx on public.vendor_user_links(vendor_id);
