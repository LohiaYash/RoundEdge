-- Client feedback records for the owner workspace.
create table if not exists public.client_feedback (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  feedback text not null check (char_length(trim(feedback)) > 0),
  received_at date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists client_feedback_client_idx on public.client_feedback(client_id, received_at desc);

alter table public.client_feedback enable row level security;
revoke all on table public.client_feedback from anon;
grant select, insert, update, delete on table public.client_feedback to authenticated;

drop policy if exists "admin client feedback" on public.client_feedback;
create policy "admin client feedback" on public.client_feedback
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));
