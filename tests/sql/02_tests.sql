\set ON_ERROR_STOP 0
\pset footer off
-- service role grants (Supabase grants these by default)
grant all on public.reviews to service_role; grant all on public.admins to service_role;
insert into public.admins values ('11111111-1111-1111-1111-111111111111');

-- 1. Insert via service role (what the Edge Function does). Client tries to sneak status=approved.
set role service_role;
insert into public.reviews (name, rating, original_text, original_lang, text_en, text_fr, text_ar, status, ip_hash)
values ('Sara M.', 4.5, 'Excellent montage, très professionnel et rapide.', 'fr', 'Excellent editing, very professional and fast.', 'Excellent montage, très professionnel et rapide.', 'مونتاج ممتاز، احترافي جدًا وسريع.', 'approved', 'hash1');
insert into public.reviews (name, rating, original_text, ip_hash) values ('Omar', 5, 'Great work on our clinic videos, thank you!', 'hash2');
select 'T1 new rows forced to pending' as test, count(*) filter (where status='pending') = 2 as pass from public.reviews;
reset role;

-- 2. Anonymous visitor
set role anon;
select 'T2 anon sees no pending reviews' as test, count(*) = 0 as pass from public.reviews where true;
reset role;
-- approve one as admin, then anon should see exactly it
set role authenticated; set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
update public.reviews set status = 'approved' where name = 'Sara M.';
select 'T3 admin sees all reviews' as test, count(*) = 2 as pass from public.reviews;
select 'T4 moderation stamped' as test, moderated_by = '11111111-1111-1111-1111-111111111111' and moderated_at is not null as pass from public.reviews where name='Sara M.';
reset role; reset request.jwt.claim.sub;

set role anon;
select 'T5 anon sees only approved' as test, count(*) = 1 and bool_and(status='approved') as pass from public.reviews;
\echo '--- T6 anon reading ip_hash must fail:'
select ip_hash from public.reviews;
\echo '--- T7 anon insert must fail:'
insert into public.reviews (name, rating, original_text) values ('Spam', 5, 'buy cheap stuff now now now');
\echo '--- T8 anon update must fail:'
update public.reviews set status='approved';
\echo '--- T9 anon delete must fail:'
delete from public.reviews;
reset role;

-- 3. Signed-in NON-admin
set role authenticated; set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
select 'T10 non-admin sees nothing' as test, count(*) = 0 as pass from public.reviews;
update public.reviews set status = 'approved';
delete from public.reviews;
select 'T11 non-admin is_admin() false' as test, public.is_admin() = false as pass;
reset role; reset request.jwt.claim.sub;
select 'T12 non-admin changed nothing' as test, count(*) = 2 and count(*) filter (where status='pending') = 1 as pass from public.reviews;

-- 4. Admin: reject, edit translation, delete; can't tamper ip_hash
set role authenticated; set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
select 'T13 admin is_admin() true' as test, public.is_admin() as pass;
update public.reviews set status = 'rejected' where name = 'Omar';
update public.reviews set text_en = 'Excellent editing — very professional and quick.', translation_status = 'manual' where name = 'Sara M.';
\echo '--- T14 admin cannot update ip_hash column (no privilege):'
update public.reviews set ip_hash = 'x';
\echo '--- T15 admin cannot insert:'
insert into public.reviews (name, rating, original_text) values ('Fake', 5, 'self-written fake review text');
reset role; reset request.jwt.claim.sub;
set role anon;
select 'T16 rejected review hidden from public' as test, count(*) = 1 as pass from public.reviews;
select 'T17 manual translation visible' as test, text_en = 'Excellent editing — very professional and quick.' as pass from public.reviews;
reset role;
set role authenticated; set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
delete from public.reviews where name = 'Omar';
select 'T18 admin delete works' as test, count(*) = 1 as pass from public.reviews;
reset role; reset request.jwt.claim.sub;

-- 5. Constraints
set role service_role;
\echo '--- T19 rating 4.3 must fail (half steps only):'
insert into public.reviews (name, rating, original_text) values ('Bad', 4.3, 'this rating is not a half step');
\echo '--- T20 rating 6 must fail:'
insert into public.reviews (name, rating, original_text) values ('Bad', 6, 'this rating is above five stars');
\echo '--- T21 too-short text must fail:'
insert into public.reviews (name, rating, original_text) values ('Bad', 3, 'short');
insert into public.reviews (name, rating, original_text) values ('Zero', 0, 'zero stars is allowed by the brief');
select 'T22 zero-star rating allowed' as test, count(*) = 1 as pass from public.reviews where rating = 0;
reset role;
