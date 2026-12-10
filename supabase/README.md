# Reviews backend (Supabase) — setup

The website stays on GitHub Pages. Supabase (free plan) stores the reviews, runs the two
server functions, and handles the admin login. Until you finish these steps the site shows
"Online reviews will open soon" and keeps the existing testimonials.

**What is where**

| Piece | File | Runs on |
|---|---|---|
| Tables, admin role, Row Level Security | `migrations/20261210000000_reviews.sql` | Supabase database |
| Public submission (validation, spam traps, rate limits, translation) | `functions/submit-review/` | Supabase Edge Function |
| Admin re-translation | `functions/translate-review/` | Supabase Edge Function |
| Shared logic | `functions/_shared/core.ts` | both functions |
| Public config (URL + public key) | `../data/config.js` | website |

Secrets (service-role key, DeepL key, IP salt) live **only** in Supabase function secrets / GitHub secrets — never in the website or the repository.

---

## Step 1 — Create the project (5 min)
1. Sign up at **supabase.com** → **New project**. Pick a region close to Morocco (e.g. *West EU (Ireland)* or *Central EU (Frankfurt)*). Choose a strong **database password** and keep it.
2. When it's ready: **Project Settings → API**. Note the **Project URL** and the **anon / publishable** key.

## Step 2 — Create your admin account
1. **Authentication → Users → Add user → Create new user**: your email + a strong password, tick *Auto Confirm User*.
2. Copy the new user's **UID**.
3. **Authentication → Sign In / Providers**: turn **off** "Allow new users to sign up" (only you need an account).

## Step 3 — (Optional) translation key
Create a free **DeepL API** account (deepl.com/pro-api, "DeepL API Free", 500,000 characters/month) and copy the API key.
Without a key, reviews still work: they are shown in their original language.

## Step 4 — Deploy the backend from GitHub (no computer needed)
1. In GitHub: **Repository → Settings → Secrets and variables → Actions → New repository secret**, add:
   - `SUPABASE_ACCESS_TOKEN` — supabase.com → avatar → **Account preferences → Access Tokens → Generate**
   - `SUPABASE_PROJECT_REF` — the id in your project URL `https://<this-part>.supabase.co`
   - `SUPABASE_DB_PASSWORD` — the password from step 1
   - `IP_HASH_SALT` — any long random text (e.g. 40 random letters/numbers)
   - `DEEPL_API_KEY` — optional, from step 3
2. **Actions → Deploy Supabase backend → Run workflow.** It creates the tables and security rules, stores the secrets and deploys both functions.

*Alternative (computer + terminal):* `npx supabase login`, `npx supabase link --project-ref <ref>`, `npx supabase db push`, `npx supabase secrets set IP_HASH_SALT=… DEEPL_API_KEY=… ALLOWED_ORIGINS=https://yassineboufares.github.io`, then `npx supabase functions deploy submit-review --no-verify-jwt` and the same for `translate-review`.
You can also paste the migration into **SQL Editor → New query → Run**.

## Step 5 — Make yourself admin
**SQL Editor → New query**, replace the UID and run:
```sql
insert into public.admins (user_id) values ('PASTE-YOUR-UID-HERE');
```

## Step 6 — Connect the website
Edit `data/config.js` (GitHub → file → ✏️):
```js
export const config = {
  supabaseUrl: "https://<ref>.supabase.co",
  supabaseAnonKey: "<anon or publishable key>",
};
```
Commit. The site redeploys automatically.

## Step 7 — Check it works
1. Open the site → **Reviews → Write a review**, submit a test review. You should see the thank-you message.
2. It must **not** appear publicly yet (pending).
3. Open **https://yassineboufares.github.io/admin/**, sign in → approve it → it appears on the site with the new average.
4. Delete the test review from the admin.

## Security summary
- Visitors can only **read approved reviews** (specific columns). They cannot insert, edit, approve or delete — the database refuses (Row Level Security + column privileges).
- Submissions go through `submit-review`: honeypot field, minimum fill time, length/rating/link validation, HTML stripping, **3 reviews per IP per hour / 6 per day**, global flood limit, allowed-origin check. IPs are stored only as salted hashes.
- New reviews are always **pending**; a database trigger enforces it.
- Only users listed in `public.admins` can moderate; `/admin/` is not linked anywhere and is `noindex`, but the protection is the database itself, not the hidden URL.
- Translations are generated **once** at submission and stored; visitors never trigger translation. If translation fails, the original text is shown.

## Tests
- `node --experimental-strip-types tests/edge-functions.test.ts` — function logic (35 checks)
- `tests/sql/` — RLS checks against a real Postgres (see comments)
- `python3 tests/e2e_reviews.py` — browser test against a local mock of these APIs (run `npm start` first)
