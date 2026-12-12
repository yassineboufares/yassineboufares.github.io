-- Reviews are published instantly (no manual approval). Anti-spam stays in reviews_before_insert:
-- honeypot, minimum fill time, link block, per-visitor + global rate limits, duplicate check.
-- Applied to the live project on 2026-12-12.
do $$
declare src text;
begin
  select pg_get_functiondef('public.reviews_before_insert()'::regprocedure) into src;
  src := replace(src, 'new.status := ''pending''; new.moderated_at := null;', 'new.status := ''approved''; new.moderated_at := now();');
  if position('new.status := ''approved''' in src) = 0 then raise exception 'patch failed'; end if;
  execute src;
end $$;

drop policy if exists public_insert on public.reviews;
create policy public_insert on public.reviews for insert to anon
  with check (status = 'approved'::review_status and ip_hash is not null);

update public.reviews set status = 'approved' where status = 'pending';
