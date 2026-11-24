-- OvaCare research prototype. Synthetic data only until reviewed.
begin;
create table public.assessments (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
 created_at timestamptz not null default now(),
 findings jsonb not null check (jsonb_typeof(findings) = 'object'),
 summary text not null check (char_length(summary) <= 8000)
);
create table public.cycle_records (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
 period_start date not null,
 created_at timestamptz not null default now(),
 unique(user_id, period_start)
);
alter table public.assessments enable row level security;
alter table public.cycle_records enable row level security;
revoke all on public.assessments, public.cycle_records from public, anon, authenticated;
grant select, insert, update, delete on public.assessments, public.cycle_records to authenticated;
create policy own_assessments on public.assessments for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy own_cycles on public.cycle_records for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create index assessments_user_idx on public.assessments(user_id);
commit;
