-- RLS + trigger tests for supabase/migrations/*_reviews.sql
-- Run after 00_supabase_stub.sql and the migration. Each "pass" column must be t;
-- lines marked "must fail" must print an ERROR.
\set ON_ERROR_STOP 0
grant all on public.reviews to service_role; grant all on public.admins to service_role;
insert into public.admins values ('11111111-1111-1111-1111-111111111111');

-- Visitor A (PostgREST sets request.headers per request)
set role anon;
select set_config('request.headers', '{"x-forwarded-for":"203.0.113.9, 10.0.0.1"}', false);
insert into public.reviews (name, country, rating, body, lang, form_ms) values ('Sara M.', 'Maroc', 5, 'Excellent montage, très professionnel et rapide !', 'fr', 9000);
select 'T1 visitor can insert; published immediately' as test, count(*) = 1 and bool_and(status = 'approved') as pass from public.reviews;
select 'T2 visitor reads published review' as test, name = 'Sara M.' and country = 'Maroc' and rating = 5 as pass from public.reviews;
insert into public.reviews (name, rating, body, form_ms) values ('  Omar   B. ', 4, '<b>Great</b> work   on our clinic videos!', 7000);
select 'T3 HTML stripped, spaces normalised' as test, bool_or(name = 'Omar B.' and body = 'Great work on our clinic videos!') as pass from public.reviews;
\echo '--- T4 honeypot filled (must fail: spam_detected)'
insert into public.reviews (name, rating, body, form_ms, hp) values ('Bot', 5, 'Buy followers cheap today', 9000, 'http://x');
\echo '--- T5 submitted too fast (must fail: too_fast)'
insert into public.reviews (name, rating, body, form_ms) values ('Bot', 5, 'Instant submission by a script', 300);
\echo '--- T6 link in text (must fail: links_not_allowed)'
insert into public.reviews (name, rating, body, form_ms) values ('Spam', 5, 'Visit www.cheap-stuff.com for deals', 9000);
\echo '--- T7 rating 0 (must fail: check constraint)'
insert into public.reviews (name, rating, body, form_ms) values ('Zero', 0, 'Zero stars is not allowed here', 9000);
\echo '--- T8 rating 6 (must fail: check constraint)'
insert into public.reviews (name, rating, body, form_ms) values ('Six', 6, 'Six stars is not allowed here', 9000);
\echo '--- T9 text too short (must fail: check constraint)'
insert into public.reviews (name, rating, body, form_ms) values ('Short', 3, 'short', 9000);
\echo '--- T10 3rd review same visitor OK, 4th within the hour (must fail: rate_limited)'
insert into public.reviews (name, rating, body, form_ms) values ('Sara M.', 4, 'Third message from the same visitor', 9000);
insert into public.reviews (name, rating, body, form_ms) values ('Sara M.', 4, 'Fourth message from the same visitor', 9000);
select 'T11 rate limit kept 3 rows for visitor A' as test, count(*) = 3 as pass from public.reviews;
\echo '--- T12 visitor tries to set status / translation / ip_hash (must fail: permission denied)'
insert into public.reviews (name, rating, body, form_ms, status) values ('Sneaky', 5, 'Trying to set my own status', 9000, 'approved');
insert into public.reviews (name, rating, body, form_ms, text_en) values ('Sneaky', 5, 'Trying to inject a translation', 9000, 'x');
\echo '--- T13 visitor reads ip_hash (must fail)'
select ip_hash from public.reviews;
\echo '--- T14 visitor updates (must fail)'
update public.reviews set rating = 1;
\echo '--- T15 visitor deletes (must fail)'
delete from public.reviews;

-- Visitor B (different IP) is not affected by A's limit; duplicate check
select set_config('request.headers', '{"x-forwarded-for":"198.51.100.7"}', false);
insert into public.reviews (name, rating, body, lang, form_ms) values ('محمد', 5, 'عمل رائع ومونتاج احترافي جدا، شكرا لك', 'ar', 8000);
select 'T16 another visitor can still post (Arabic)' as test, count(*) = 4 as pass from public.reviews;
\echo '--- T17 same text twice (must fail: duplicate)'
insert into public.reviews (name, rating, body, lang, form_ms) values ('محمد', 5, 'عمل رائع ومونتاج احترافي جدا، شكرا لك', 'ar', 8000);
select 'T18 average of published ratings = 4.5 ((5+4+4+5)/4)' as test, round(avg(rating), 1) = 4.5 as pass from public.reviews;
reset role;

-- Signed-in NON-admin
set role authenticated; set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
select 'T19 non-admin sees nothing' as test, count(*) = 0 as pass from public.reviews;
update public.reviews set status = 'rejected';
reset role; reset request.jwt.claim.sub;
select 'T20 non-admin changed nothing' as test, count(*) filter (where status = 'approved') = 4 as pass from public.reviews;

-- Admin
set role authenticated; set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
update public.reviews set status = 'rejected' where name = 'Omar B.';
update public.reviews set text_en = 'Excellent editing, very professional and fast!' where name = 'Sara M.' and rating = 5;
delete from public.reviews where body = 'Third message from the same visitor';
select 'T21 admin sees all' as test, count(*) = 3 as pass from public.reviews;
reset role; reset request.jwt.claim.sub;
set role anon;
select 'T22 hidden review not public' as test, count(*) = 2 and bool_and(name <> 'Omar B.') as pass from public.reviews;
select 'T23 manual translation public' as test, bool_or(text_en = 'Excellent editing, very professional and fast!') as pass from public.reviews;
reset role;

-- Approval mode
update private.review_settings set require_approval = true;
set role anon;
select set_config('request.headers', '{"x-forwarded-for":"192.0.2.44"}', false);
insert into public.reviews (name, rating, body, form_ms) values ('Pending Paul', 3, 'Should wait for approval first', 6000);
select 'T24 approval mode: new review hidden' as test, count(*) filter (where name = 'Pending Paul') = 0 as pass from public.reviews;
reset role;
select 'T25 approval mode: stored as pending' as test, status = 'pending' as pass from public.reviews where name = 'Pending Paul';
update private.review_settings set require_approval = false, max_global_hour = 4;
set role anon;
select set_config('request.headers', '{"x-forwarded-for":"192.0.2.99"}', false);
\echo '--- T26 global flood limit reached (must fail: busy)'
insert into public.reviews (name, rating, body, form_ms) values ('Flood', 3, 'Global limit should stop this one', 6000);
reset role;
\echo '--- T27 visitor cannot read private settings (must fail)'
set role anon; select * from private.review_settings; reset role;
