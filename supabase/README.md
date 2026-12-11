# Public reviews — how it works and setup

The website stays on **GitHub Pages** (free). Reviews are stored in the Supabase project
**portfolio-reviews** (Free plan, region eu-central-1). The site is already connected:
`data/config.js` holds the project URL and the **publishable** key, which is meant to be public.
The `service_role` / secret key is never used in the website.

## Flow
1. A visitor clicks **Write a review**. A form opens in a modal on the page (no email app, no account):
   name, optional service, rating 1–5, review text.
2. The database trigger validates and cleans it, blocks spam, and saves it as **pending**.
3. You approve it on `https://yassineboufares.github.io/admin/`. Only **approved** reviews are public;
   they appear under the existing testimonials, with the average rating, on every device.
4. Each new review is translated automatically (AR/FR/EN) by the `translate-review` Edge Function.

## The one step left: your admin account (≈ 2 min)
1. Supabase dashboard → project **portfolio-reviews** → **Authentication → Users → Add user → Create new user**:
   your email + a strong password, tick **Auto Confirm User**. Copy the user's **UID**.
2. **Authentication → Sign In / Providers → Email**: turn off **Allow new users to sign up**.
3. **SQL Editor** → run: `insert into public.admins (user_id) values ('<UID>');`
4. Open `/admin/`, sign in, and approve / reject / edit / delete reviews.

## Security (tested against the live project with the publishable key)
- Visitors can read **approved** reviews only (pending/rejected reviews and IP hashes are not readable).
- Visitors can insert a review but can never update, approve or delete anything, and cannot set the status.
- The trigger rejects: honeypot field filled, form sent in < 3 s, links, invalid rating/lengths,
  duplicates, and too many submissions (per visitor per hour/day, and site-wide per hour).
- Visitor IPs are stored only as a salted hash. Admin rights come from `public.admins` (Row Level Security).

## Limits (table `private.review_settings`)
`max_reviews_hour` 3, `max_reviews_day` 6, `max_global_hour` 60 — editable in the SQL editor.

## Note on `migrations/`
`20261210000000_reviews.sql` is the first version of the schema. The live project has since been
updated (service + company fields, pending by default, automatic translation, comments table).
The live database is the source of truth.

## Free-plan note
A free project is paused after 7 days without activity; visitors loading reviews counts as activity,
and a paused project can be resumed for free from the dashboard.
