-- =====================================================================
-- Public client reviews — yassineboufares.github.io
-- 100% Supabase Free plan: one table, Row Level Security and a trigger.
-- No Edge Functions, no paid APIs, no credit card.
--
-- HOW TO INSTALL: Supabase dashboard → SQL Editor → New query → paste this
-- whole file → Run. Safe to run again.
--
-- Security model
--   • Visitors (anon key) may READ published reviews and INSERT new ones.
--   • Visitors can never UPDATE or DELETE anything.
--   • A trigger validates every new review, blocks spam (honeypot + timing +
--     links), rate-limits per visitor (salted IP hash) and globally.
--   • Signed-in administrators (listed in public.admins) can hide,
--     publish, edit (incl. manual translations) and delete reviews.
-- =====================================================================

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

-- Private settings (not reachable through the API)
create schema if not exists private;
revoke all on schema private from public;

create table if not exists private.review_settings (
  id               boolean primary key default true check (id),
  ip_salt          text    not null default encode(extensions.gen_random_bytes(32), 'hex'),
  require_approval boolean not null default false,  -- true = new reviews wait for admin approval
  max_per_ip_hour  int     not null default 3,
  max_per_ip_day   int     not null default 6,
  max_global_hour  int     not null default 40
);
insert into private.review_settings default values on conflict (id) do nothing;

do $$ begin
  create type public.review_status as enum ('pending', 'approved', 'rejected');
exception when duplicate_object then null; end $$;

create table if not exists public.reviews (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  name         text not null check (char_length(name) between 2 and 80),
  country      text check (country is null or char_length(country) <= 60),
  rating       smallint not null check (rating between 1 and 5),
  body         text not null check (char_length(body) between 10 and 2000),
  lang         text check (lang in ('ar', 'fr', 'en')),          -- language of the original text
  text_ar      text check (text_ar is null or char_length(text_ar) <= 4000),  -- optional manual translations
  text_fr      text check (text_fr is null or char_length(text_fr) <= 4000),
  text_en      text check (text_en is null or char_length(text_en) <= 4000),
  status       public.review_status not null default 'approved',
  ip_hash      text,                -- salted SHA-256 of the visitor IP (rate limiting only)
  hp           text,                -- honeypot input, always cleared
  form_ms      integer,             -- time spent on the form, always cleared
  moderated_at timestamptz,
  moderated_by uuid
);
create index if not exists reviews_status_created_idx on public.reviews (status, created_at desc);
create index if not exists reviews_ip_created_idx     on public.reviews (ip_hash, created_at desc);

create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer
set search_path = public, pg_temp
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ── Validation, spam protection and rate limiting on every new review ──
create or replace function public.reviews_before_insert()
returns trigger
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  cfg      private.review_settings;
  headers  json;
  ip       text;
  h        text;
  n_hour   int;
  n_day    int;
  n_global int;
  ctrl     constant text := '[\x01-\x08\x0B\x0C\x0E-\x1F\x7F​⁠﻿]';
begin
  select * into cfg from private.review_settings limit 1;

  -- spam traps (honeypot field must be empty; humans take > 3 s to fill the form)
  if coalesce(btrim(new.hp), '') <> '' then raise exception 'spam_detected' using errcode = 'P0001'; end if;
  if new.form_ms is null or new.form_ms < 3000 then raise exception 'too_fast' using errcode = 'P0001'; end if;

  -- normalise text: strip control chars and HTML, collapse spaces
  new.name    := btrim(regexp_replace(regexp_replace(new.name, ctrl, '', 'g'), '\s+', ' ', 'g'));
  new.country := nullif(btrim(regexp_replace(regexp_replace(coalesce(new.country, ''), ctrl, '', 'g'), '\s+', ' ', 'g')), '');
  new.body    := btrim(regexp_replace(regexp_replace(regexp_replace(new.body, ctrl, '', 'g'), '<[^>]*>', '', 'g'), '[ \t]+', ' ', 'g'));
  if (new.name || ' ' || coalesce(new.country, '') || ' ' || new.body) ~* '(https?://|www\.|\m[a-z0-9-]+\.(com|net|ru|xyz|top|info|biz)\M)' then
    raise exception 'links_not_allowed' using errcode = 'P0001';
  end if;
  if new.lang is not null and new.lang not in ('ar', 'fr', 'en') then new.lang := null; end if;

  -- identify the visitor only by a salted hash of the IP sent by Supabase's API gateway
  headers := nullif(current_setting('request.headers', true), '')::json;
  ip := btrim(coalesce(split_part(headers ->> 'x-forwarded-for', ',', 1), headers ->> 'cf-connecting-ip', headers ->> 'x-real-ip', 'unknown'));
  h  := encode(extensions.digest(cfg.ip_salt || ':' || ip, 'sha256'), 'hex');

  select count(*) filter (where created_at > now() - interval '1 hour'), count(*)
    into n_hour, n_day
    from public.reviews where ip_hash = h and created_at > now() - interval '1 day';
  if n_hour >= cfg.max_per_ip_hour or n_day >= cfg.max_per_ip_day then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;
  select count(*) into n_global from public.reviews where created_at > now() - interval '1 hour';
  if n_global >= cfg.max_global_hour then raise exception 'busy' using errcode = 'P0001'; end if;
  if exists (select 1 from public.reviews where ip_hash = h and body = new.body) then
    raise exception 'duplicate' using errcode = 'P0001';
  end if;

  -- server-controlled fields
  new.id           := gen_random_uuid();
  new.ip_hash      := h;
  new.hp           := null;
  new.form_ms      := null;
  new.created_at   := now();
  new.updated_at   := now();
  new.text_ar      := null;
  new.text_fr      := null;
  new.text_en      := null;
  new.moderated_at := null;
  new.moderated_by := null;
  new.status       := case when cfg.require_approval then 'pending' else 'approved' end::public.review_status;
  return new;
end $$;

drop trigger if exists reviews_before_insert on public.reviews;
create trigger reviews_before_insert before insert on public.reviews
  for each row execute function public.reviews_before_insert();

create or replace function public.reviews_before_update()
returns trigger language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.id := old.id; new.created_at := old.created_at; new.ip_hash := old.ip_hash;
  new.hp := null; new.form_ms := null; new.updated_at := now();
  if new.status is distinct from old.status then new.moderated_at := now(); new.moderated_by := auth.uid(); end if;
  return new;
end $$;
drop trigger if exists reviews_before_update on public.reviews;
create trigger reviews_before_update before update on public.reviews
  for each row execute function public.reviews_before_update();

-- ── Privileges + Row Level Security ─────────────────────────────────
alter table public.reviews enable row level security;
alter table public.admins  enable row level security;

revoke all on public.reviews from anon, authenticated;
revoke all on public.admins  from anon, authenticated;

-- Visitors: read these columns of published reviews; insert only these columns.
grant select (id, created_at, name, country, rating, body, lang, text_ar, text_fr, text_en, status) on public.reviews to anon;
grant insert (name, country, rating, body, lang, hp, form_ms) on public.reviews to anon;

-- Administrators
grant select on public.reviews to authenticated;
grant update (name, country, rating, body, lang, text_ar, text_fr, text_en, status) on public.reviews to authenticated;
grant delete on public.reviews to authenticated;
grant select on public.admins to authenticated;

drop policy if exists "public_read_published" on public.reviews;
create policy "public_read_published" on public.reviews for select to anon using (status = 'approved');

drop policy if exists "public_insert" on public.reviews;
create policy "public_insert" on public.reviews for insert to anon with check (ip_hash is not null);

drop policy if exists "admin_select" on public.reviews;
create policy "admin_select" on public.reviews for select to authenticated using (public.is_admin());
drop policy if exists "admin_update" on public.reviews;
create policy "admin_update" on public.reviews for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin_delete" on public.reviews;
create policy "admin_delete" on public.reviews for delete to authenticated using (public.is_admin());

drop policy if exists "admin_self" on public.admins;
create policy "admin_self" on public.admins for select to authenticated using (user_id = auth.uid());

-- Optional: require approval before reviews appear
--   update private.review_settings set require_approval = true;
