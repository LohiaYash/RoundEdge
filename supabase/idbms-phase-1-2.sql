-- RoundEdge IDBMS — Phase 1 & 2
-- Run after the existing RoundEdge management schema.

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(),
  name text not null, email text, phone text, property_type text, property_location text,
  budget numeric(12,2), preferences text, lead_id uuid references public.consultation_requests(id)
);
create table if not exists public.project_tasks (
  id uuid primary key default gen_random_uuid(), project_id uuid not null references public.projects(id) on delete cascade,
  title text not null, status text not null default 'todo', priority text not null default 'medium', due_date date, assignee text, created_at timestamptz not null default now()
);
create table if not exists public.project_milestones (
  id uuid primary key default gen_random_uuid(), project_id uuid not null references public.projects(id) on delete cascade,
  title text not null, due_date date, completed_at timestamptz, created_at timestamptz not null default now()
);
create table if not exists public.site_reports (
  id uuid primary key default gen_random_uuid(), project_id uuid not null references public.projects(id) on delete cascade,
  report_date date not null default current_date, progress_note text not null, issues text, created_at timestamptz not null default now()
);
create table if not exists public.activity_log (
  id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(),
  entity_type text not null, entity_id uuid, action text not null, detail text, actor_id uuid references auth.users(id)
);
alter table public.consultation_requests add column if not exists source text not null default 'Website';
alter table public.consultation_requests add column if not exists pipeline_stage text not null default 'New Lead';
alter table public.consultation_requests add column if not exists score integer not null default 0;
alter table public.consultation_requests add column if not exists budget numeric(12,2);
alter table public.consultation_requests add column if not exists next_follow_up date;
alter table public.consultation_requests add column if not exists assigned_to text;
alter table public.projects add column if not exists project_code text unique;
alter table public.projects add column if not exists property_type text;
alter table public.projects add column if not exists area_sqft numeric(10,2);
alter table public.projects add column if not exists scope text;
alter table public.projects add column if not exists actual_expenditure numeric(12,2) not null default 0;
alter table public.projects add column if not exists start_date date;
alter table public.projects add column if not exists target_date date;
alter table public.projects add column if not exists risk_level text not null default 'low';
alter table public.clients enable row level security;
alter table public.project_tasks enable row level security;
alter table public.project_milestones enable row level security;
alter table public.site_reports enable row level security;
alter table public.activity_log enable row level security;
create policy "admin clients" on public.clients for all using(public.is_admin()) with check(public.is_admin());
create policy "admin project tasks" on public.project_tasks for all using(public.is_admin()) with check(public.is_admin());
create policy "admin project milestones" on public.project_milestones for all using(public.is_admin()) with check(public.is_admin());
create policy "admin site reports" on public.site_reports for all using(public.is_admin()) with check(public.is_admin());
create policy "admin activity log" on public.activity_log for all using(public.is_admin()) with check(public.is_admin());
create index if not exists consultation_pipeline_idx on public.consultation_requests(pipeline_stage, created_at desc);
create index if not exists project_task_project_idx on public.project_tasks(project_id, status);
