-- Run in Supabase Dashboard → SQL Editor after enabling Email OTP.
-- This prevents unauthenticated clients from inserting consultation requests.

drop policy if exists "anyone can create consultation" on public.consultation_requests;

create policy "verified visitors can create consultation"
on public.consultation_requests
for insert
to authenticated
with check (
  lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
);
