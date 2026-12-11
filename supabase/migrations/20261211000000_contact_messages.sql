-- =====================================================================
-- Contact messages — the project-enquiry form on the home page.
-- Same model as reviews: visitors can only INSERT (never read anything);
-- a trigger validates, blocks spam and rate-limits; only administrators
-- (public.admins) can read, mark and delete messages in /admin/.
-- Reuses private.clean_text, private.visitor_hash and public.is_admin().
-- Safe to run again.
-- =====================================================================

create table if not exists public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name       text not null check (char_length(name) between 2 and 80),
  email      text not null check (char_length(email) <= 200 and email ~* '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  service    text check (service is null or char_length(service) <= 80),
  body       text not null check (char_length(body) between 10 and 4000),
  lang       text check (lang in ('ar', 'fr', 'en')),
  status     text not null default 'new' check (status in ('new', 'read', 'archived')),
  ip_hash    text,
  hp         text,
  form_ms    integer
);
create index if not exists contact_messages_status_created_idx on public.contact_messages (status, created_at desc);
create index if not exists contact_messages_ip_created_idx     on public.contact_messages (ip_hash, created_at desc);

create or replace function public.contact_messages_before_insert()
returns trigger language plpgsql security definer
set search_path = public, extensions, pg_temp
as $$
declare h text; n_hour int; n_day int; n_global int; n_links int;
begin
  if coalesce(btrim(new.hp), '') <> '' then raise exception 'spam_detected' using errcode = 'P0001'; end if;
  if new.form_ms is null or new.form_ms < 3000 then raise exception 'too_fast' using errcode = 'P0001'; end if;

  new.name    := regexp_replace(private.clean_text(new.name), '\s+', ' ', 'g');
  new.email   := lower(private.clean_text(new.email));
  new.service := nullif(private.clean_text(new.service), '');
  new.body    := private.clean_text(new.body);
  if new.lang is not null and new.lang not in ('ar', 'fr', 'en') then new.lang := null; end if;
  -- a client may share a reference link or two; more than that is almost always spam
  select count(*) into n_links from regexp_matches(new.body, '(https?://|www\.)', 'gi');
  if n_links > 2 or private.has_link(new.name) then raise exception 'links_not_allowed' using errcode = 'P0001'; end if;

  h := private.visitor_hash();
  select count(*) filter (where created_at > now() - interval '1 hour'), count(*) into n_hour, n_day
    from public.contact_messages where ip_hash = h and created_at > now() - interval '1 day';
  if n_hour >= 3 or n_day >= 8 then raise exception 'rate_limited' using errcode = 'P0001'; end if;
  select count(*) into n_global from public.contact_messages where created_at > now() - interval '1 hour';
  if n_global >= 40 then raise exception 'busy' using errcode = 'P0001'; end if;
  if exists (select 1 from public.contact_messages where ip_hash = h and body = new.body) then
    raise exception 'duplicate' using errcode = 'P0001';
  end if;

  new.id := gen_random_uuid(); new.created_at := now(); new.ip_hash := h;
  new.hp := null; new.form_ms := null; new.status := 'new';
  return new;
end $$;
revoke all on function public.contact_messages_before_insert() from public, anon, authenticated;

drop trigger if exists contact_messages_before_insert on public.contact_messages;
create trigger contact_messages_before_insert before insert on public.contact_messages
  for each row execute function public.contact_messages_before_insert();

alter table public.contact_messages enable row level security;
revoke all on public.contact_messages from anon, authenticated;

-- Visitors: insert only (no select — messages are private).
grant insert (name, email, service, body, lang, hp, form_ms) on public.contact_messages to anon;
-- Administrators
grant select, delete on public.contact_messages to authenticated;
grant update (status) on public.contact_messages to authenticated;

drop policy if exists "public_insert" on public.contact_messages;
create policy "public_insert" on public.contact_messages for insert to anon with check (ip_hash is not null);
drop policy if exists "admin_select" on public.contact_messages;
create policy "admin_select" on public.contact_messages for select to authenticated using (public.is_admin());
drop policy if exists "admin_update" on public.contact_messages;
create policy "admin_update" on public.contact_messages for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin_delete" on public.contact_messages;
create policy "admin_delete" on public.contact_messages for delete to authenticated using (public.is_admin());
