-- goto: one saved map per person. Run this once in Supabase: SQL Editor > New query > paste > Run.
create table if not exists public.maps (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  name       text,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Only you can read or change your own map.
alter table public.maps enable row level security;

drop policy if exists "read own map"   on public.maps;
drop policy if exists "insert own map" on public.maps;
drop policy if exists "update own map" on public.maps;
drop policy if exists "delete own map" on public.maps;

create policy "read own map"   on public.maps for select using (auth.uid() = user_id);
create policy "insert own map" on public.maps for insert with check (auth.uid() = user_id);
create policy "update own map" on public.maps for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "delete own map" on public.maps for delete using (auth.uid() = user_id);

-- 30 Dec: reports ("Something wrong?") and suggestions ("Suggest a place").
-- Anyone can send a report; only signed-in people can suggest. Nobody can read them back from the app:
-- you review them in the Supabase dashboard (Table editor), or I export them into the review sheet.
create table if not exists public.reports (
  id         bigint generated always as identity primary key,
  city       text not null,
  place      text not null,
  reason     text not null,
  note       text,
  user_id    uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.reports enable row level security;
drop policy if exists "anyone can report" on public.reports;
create policy "anyone can report" on public.reports for insert to anon, authenticated
  with check (user_id is null or user_id = auth.uid());

create table if not exists public.suggestions (
  id         bigint generated always as identity primary key,
  city       text not null,
  name       text not null,
  location   text,
  kind       text,
  why        text,
  lat        double precision,
  lng        double precision,
  user_id    uuid not null references auth.users(id) on delete cascade,
  status     text not null default 'new',   -- new / accepted / declined
  created_at timestamptz not null default now()
);
alter table public.suggestions enable row level security;
drop policy if exists "signed-in can suggest" on public.suggestions;
drop policy if exists "see own suggestions" on public.suggestions;
create policy "signed-in can suggest" on public.suggestions for insert to authenticated with check (user_id = auth.uid());
create policy "see own suggestions"  on public.suggestions for select to authenticated using (user_id = auth.uid());

-- Let the app reach these three tables. The row rules above still decide who can see or change each row.
grant select, insert, update, delete on public.maps to authenticated;
grant insert on public.reports to anon, authenticated;
grant select, insert on public.suggestions to authenticated;
