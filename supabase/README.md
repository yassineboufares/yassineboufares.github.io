# Public reviews — setup (100% free, no credit card)

The website stays on **GitHub Pages** (free). Reviews are stored in **Supabase Free**
(free plan, no credit card required). Nothing else is used: no Edge Functions,
no paid APIs, no translation services, no subscriptions.

Until you finish these steps the site shows "Reviews are being set up" — it never shows fake reviews or ratings.

## 1. Create the free project (≈ 3 min)
1. Sign up at **supabase.com** (GitHub or email).
2. Create an **organization** → plan **Free – $0/month**.
3. **New project** → name `portfolio-reviews`, pick a strong database password, region close to Morocco (e.g. *Central EU (Frankfurt)* or *West EU (Ireland)*) → **Create**.

## 2. Create the database (one paste)
**SQL Editor → New query** → paste the whole file
`supabase/migrations/20261210000000_reviews.sql` → **Run**.
It creates the table, the security rules, the validation/anti-spam trigger and the admin list. Running it again is safe.

## 3. Connect the website
**Project Settings → API** (or **Connect**): copy the **Project URL** and the **anon / publishable** key
(never the `service_role` / secret key). Put them in `data/config.js`:
```js
export const config = {
  supabaseUrl: "https://<project-ref>.supabase.co",
  supabaseAnonKey: "<anon or publishable key>",
};
```
Commit → GitHub Pages redeploys automatically. Reviews now work for everyone.

## 4. (Optional) Admin access to hide/delete reviews
1. **Authentication → Users → Add user** (your email + password, *Auto Confirm*). Copy the user's **UID**.
2. **Authentication → Sign In / Providers** → turn off *Allow new users to sign up*.
3. **SQL Editor**: `insert into public.admins (user_id) values ('<UID>');`
4. Open `https://yassineboufares.github.io/admin/` and sign in.

## Behaviour & options
- **Published immediately.** To check reviews before they appear instead, run once:
  `update private.review_settings set require_approval = true;`
- **Limits:** 3 reviews per visitor per hour, 6 per day, 40 per hour site-wide — change in `private.review_settings`.
- **Translations:** reviews are shown as written. Visitors get a free "Translate" link (Google Translate website, no API).
  From the admin page you can add your own translations; they are then shown in that language with "Show original".

## Security
- Visitors can **read** published reviews and **add** a review. They can **never edit or delete** (no UPDATE/DELETE privileges; tested).
- Visitors can only write `name, country, rating, body, lang` (+ two anti-spam fields that are always cleared). They cannot set the status, date or translations.
- Every new review passes a database trigger: required fields and lengths, rating 1–5, HTML stripped, links blocked, honeypot field, minimum time on the form, per-visitor and global rate limits, duplicate check. Visitor IPs are stored only as a salted hash.
- The only key in the website is the public anon/publishable key, which is designed to be public with these Row Level Security rules. The `service_role` key is never used.

## Free-plan notes
- Supabase Free: 500 MB database (millions of reviews), no card. A free project is **paused after 7 days without any activity**; visitors loading reviews counts as activity, and a paused project can be resumed for free from the dashboard.
- GitHub Pages and GitHub Actions are free for this public repository.

## Tests
- `tests/sql/` — security and trigger tests against PostgreSQL (27 checks).
- `tests/e2e_reviews.py` + `tests/bridge.mjs` — browser test of submissions, persistence, averages and admin against a real Postgres database.
