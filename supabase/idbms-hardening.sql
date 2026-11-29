-- RoundEdge management hardening: private documents, standard roles and reviewable AI drafts.
alter table public.documents add column if not exists mime_type text;
alter table public.documents add column if not exists byte_size bigint;
alter table public.documents add column if not exists uploaded_by uuid references auth.users(id);

create table if not exists public.ai_drafts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  module text not null,
  prompt_context text not null,
  draft_text text not null,
  status text not null default 'pending_review' check (status in ('pending_review','approved','rejected')),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id)
);
alter table public.ai_drafts enable row level security;
create policy "admin ai drafts" on public.ai_drafts for all using(public.is_admin()) with check(public.is_admin());

insert into public.roles (name, description, is_system) values
  ('Business Owner','Full operational access',true),
  ('Operations Manager','Delivery and operational coordination',true),
  ('Sales Executive','Lead and client relationship work',true),
  ('Interior Designer','Design and project collaboration',true),
  ('Project Manager','Project delivery and site execution',true),
  ('Site Supervisor','Site reporting and daily progress',true),
  ('Procurement Manager','Vendors, purchase orders and inventory',true),
  ('Accountant','Finance and payment records',true),
  ('HR Manager','Employee and workforce administration',true),
  ('Vendor / Contractor','Vendor-specific portal access',true),
  ('Client','Client-specific portal access',true)
on conflict (name) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('roundedge-documents','roundedge-documents',false,10485760,array['application/pdf','image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=false, file_size_limit=10485760;

create policy "owner reads roundedge documents" on storage.objects for select using (bucket_id='roundedge-documents' and public.is_admin());
create policy "owner uploads roundedge documents" on storage.objects for insert with check (bucket_id='roundedge-documents' and public.is_admin());
create policy "owner updates roundedge documents" on storage.objects for update using (bucket_id='roundedge-documents' and public.is_admin()) with check (bucket_id='roundedge-documents' and public.is_admin());
create policy "owner deletes roundedge documents" on storage.objects for delete using (bucket_id='roundedge-documents' and public.is_admin());

create index if not exists documents_project_idx on public.documents(project_id, created_at desc);
create index if not exists payments_project_date_idx on public.payments(project_id, payment_date desc);
create index if not exists notification_user_idx on public.notifications(user_id, created_at desc);
