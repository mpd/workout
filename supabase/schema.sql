-- PowerBlock Zero-Fuss Workout Tracker Schema
-- Paste this into your free Supabase project's SQL Editor and click "Run".

create table if not exists public.workout_preferences (
  id text primary key default 'default',
  heavy_weight numeric not null default 40,
  moderate_weight numeric not null default 30,
  single_weight numeric not null default 45,
  unit text not null default 'lb' check (unit in ('lb', 'kg')),
  rounds integer not null default 3 check (rounds in (2, 3)),
  rdl_mode text not null default 'two-leg' check (rdl_mode in ('two-leg', 'kickstand')),
  sound_enabled boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.workout_sessions (
  id uuid primary key default gen_random_uuid(),
  completed_at timestamptz not null default now(),
  duration_seconds integer not null,
  rounds integer not null check (rounds in (2, 3)),
  rdl_mode text not null check (rdl_mode in ('two-leg', 'kickstand')),
  heavy_weight numeric not null,
  moderate_weight numeric not null,
  single_weight numeric not null,
  unit text not null default 'lb' check (unit in ('lb', 'kg')),
  tempo_flags jsonb not null default '[]'::jsonb,
  notes text
);

create index if not exists workout_sessions_completed_at_idx
  on public.workout_sessions (completed_at desc);

-- Single-user personal tracker starter policies.
-- For multi-user or public deployments, add Supabase Auth and scope by auth.uid().
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.workout_preferences to anon, authenticated;
grant select, insert, update, delete on table public.workout_sessions to anon, authenticated;

alter table public.workout_preferences enable row level security;
alter table public.workout_sessions enable row level security;

create policy "Allow anon read/write preferences"
  on public.workout_preferences
  for all
  to anon, authenticated
  using (true)
  with check (true);

create policy "Allow anon read/write sessions"
  on public.workout_sessions
  for all
  to anon, authenticated
  using (true)
  with check (true);
