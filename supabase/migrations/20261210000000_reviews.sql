-- =====================================================================
-- Client reviews — yassineboufares.github.io
-- Run once in Supabase: SQL Editor → paste → Run  (or `supabase db push`)
--
-- Security model
--   • anon (public site):  can READ approved reviews only (selected columns)
--   • anon CANNOT insert:  submissions go through the submit-review Edge Function,
--                          which validates, rate-limits and inserts with the service role
--   • authenticated admin: can read / update / delete everything (RLS: is_admin())
--   • other signed-in users: nothing
-- =====================================================================

create extension if not exists pgcrypto;

do $$ begin
  create type public.review_status as enum ('pending', 'approved', 'rejected');
exception when duplicate_object then null; end $$;

create table if not exists public.reviews (
  id                 uuid primary key default gen_random_uuid(),
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  name               text not null check (char_length(btrim(name)) between 2 and 80),
  company            text check (company is null or char_length(company) <= 120),
  rating             numeric(2,1) not null check (rating >= 0 and rating <= 5 and rating * 2 = trunc(rating * 2)),
  service            text check (service is null or char_length(service) <= 80),
  original_text      text not null check (char_length(btrim(original_text)) between 10 and 2000),
  original_lang      text check (original_lang in ('ar', 'fr', 'en')),
  text_ar            text check (text_ar is null or char_length(text_ar) <= 4000),
  text_fr            text check (text_fr is null or char_length(text_fr) <= 4000),
  text_en            text check (text_en is null or char_length(text_en) <= 4000),
  translation_status text not null default 'pending'
                     check (translation_status in ('pending', 'done', 'partial', 'failed', 'manual')),
  translation_error  text,
  status             public.review_status not null default 'pending',
  site_lang          text check (site_lang in ('ar', 'fr', 'en')),
  ip_hash            text,          -- salted SHA-256 of the IP, for rate limiting only
  moderated_at       timestamptz,
  moderated_by       uuid
);

create index if not exists reviews_status_created_idx on public.reviews (status, created_at desc);
create index if not exists reviews_ip_created_idx     on public.reviews (ip_hash, created_at desc);

-- Administrators: add your own auth user id here after creating your account.
create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = public, pg_temp
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- Keep bookkeeping columns honest on every update.
create or replace function public.reviews_before_update()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.id         := old.id;
  new.created_at := old.created_at;
  new.ip_hash    := old.ip_hash;
  new.site_lang  := old.site_lang;
  new.updated_at := now();
  if new.status is distinct from old.status then
    new.moderated_at := now();
    new.moderated_by := auth.uid();
  end if;
  return new;
end $$;

drop trigger if exists reviews_before_update on public.reviews;
create trigger reviews_before_update
  before update on public.reviews
  for each row execute function public.reviews_before_update();

-- New rows always start as pending, whatever the client sends.
create or replace function public.reviews_before_insert()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.status       := 'pending';
  new.moderated_at := null;
  new.moderated_by := null;
  new.created_at   := now();
  return new;
end $$;

drop trigger if exists reviews_before_insert on public.reviews;
create trigger reviews_before_insert
  before insert on public.reviews
  for each row execute function public.reviews_before_insert();

-- ── Row Level Security ─────────────────────────────────────────────
alter table public.reviews enable row level security;
alter table public.admins  enable row level security;

revoke all on public.reviews from anon, authenticated;
revoke all on public.admins  from anon, authenticated;

-- Public: only these columns (never ip_hash, site_lang, moderation info).
grant select (id, created_at, name, company, rating, service, original_text, original_lang,
              text_ar, text_fr, text_en, translation_status, status)
  on public.reviews to anon;

-- Admins (signed in): read, edit text/translations/status, delete. No insert.
grant select on public.reviews to authenticated;
grant update (name, company, rating, service, original_text, original_lang,
              text_ar, text_fr, text_en, translation_status, translation_error, status)
  on public.reviews to authenticated;
grant delete on public.reviews to authenticated;
grant select on public.admins to authenticated;

drop policy if exists "public_read_approved" on public.reviews;
create policy "public_read_approved" on public.reviews
  for select to anon using (status = 'approved');

drop policy if exists "admin_select" on public.reviews;
create policy "admin_select" on public.reviews
  for select to authenticated using (public.is_admin());

drop policy if exists "admin_update" on public.reviews;
create policy "admin_update" on public.reviews
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin_delete" on public.reviews;
create policy "admin_delete" on public.reviews
  for delete to authenticated using (public.is_admin());

drop policy if exists "admin_self" on public.admins;
create policy "admin_self" on public.admins
  for select to authenticated using (user_id = auth.uid());
