-- =====================================================================
-- Project 91: Bookmark Manager  |  Database design (Supabase / PostgreSQL)
-- Run this file first in the Supabase SQL Editor.
-- =====================================================================

-- ---------- Table 1: folders ----------
create table public.folders (
  id          bigint generated always as identity primary key,
  user_id     uuid not null default auth.uid()
                references auth.users (id) on delete cascade,
  name        text not null
                check (char_length(btrim(name)) between 1 and 60),
  created_at  timestamptz not null default now(),
  unique (user_id, name)                      -- a user cannot have two folders with the same name
);

-- ---------- Table 2: bookmarks ----------
-- "folder" is stored as folder_id, a foreign key to the folders table.
create table public.bookmarks (
  id          bigint generated always as identity primary key,
  user_id     uuid not null default auth.uid()
                references auth.users (id) on delete cascade,
  folder_id   bigint not null
                references public.folders (id) on delete restrict,
  title       text not null
                check (char_length(btrim(title)) between 1 and 150),
  url         text not null
                check (url ~* '^https?://[^[:space:]]+\.[^[:space:]]+$'),
  created_at  timestamptz not null default now(),
  unique (user_id, url)                       -- duplicate links are rejected for the same user
);

create index bookmarks_user_folder_idx on public.bookmarks (user_id, folder_id);
create index bookmarks_user_created_idx on public.bookmarks (user_id, created_at desc);

-- ---------- Row Level Security (RLS) ----------
-- With RLS on, every query only sees rows where user_id = the logged-in user.
alter table public.folders   enable row level security;
alter table public.bookmarks enable row level security;

-- Let logged-in users use the tables through the Supabase API (RLS still applies).
grant select, insert, update, delete on public.folders   to authenticated;
grant select, insert, update, delete on public.bookmarks to authenticated;

-- folders policies
create policy "folders_select_own" on public.folders
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "folders_insert_own" on public.folders
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "folders_update_own" on public.folders
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "folders_delete_own" on public.folders
  for delete to authenticated using ((select auth.uid()) = user_id);

-- bookmarks policies (a bookmark may only point to one of the user's own folders)
create policy "bookmarks_select_own" on public.bookmarks
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "bookmarks_insert_own" on public.bookmarks
  for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.folders f
                where f.id = folder_id and f.user_id = (select auth.uid()))
  );
create policy "bookmarks_update_own" on public.bookmarks
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.folders f
                where f.id = folder_id and f.user_id = (select auth.uid()))
  );
create policy "bookmarks_delete_own" on public.bookmarks
  for delete to authenticated using ((select auth.uid()) = user_id);
