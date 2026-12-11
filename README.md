# Yassine Boufares — Portfolio

Personal CV + portfolio website for **Yassine Boufares**, Video Editor & Motion Graphics Designer (Agadir, Morocco).

Plain HTML / CSS / JavaScript — **no framework, no build step, no dependencies**. Hosted for free on GitHub Pages.

---

## Languages (English · Français · العربية)

- Switcher in the header (and mobile menu). The choice is saved in the browser and kept on return visits.
- Arabic switches the whole layout to right-to-left and uses Arabic fonts (Noto Kufi Arabic for headings, IBM Plex Sans Arabic for text).
- Switching re-renders the page in place — no reload, same scroll position.
- Interface strings: `assets/js/i18n.js`. Content: the data files use `{ en, fr, ar }` for every text field.

## Services first, then HUMAI

- **Services** (available now) come right after the hero — edit `data/services.js`; each links to real examples (`proof`).
- **HUMAI** is a separate future section (Coming soon — 2027) after the portfolio — text in `assets/js/i18n.js` (`humai.*`). It is deliberately not presented as a bookable service.

## Client reviews (free)

Visitors click **Write a review**, which opens a form in a modal on the page (no email app, no account): name, optional service, 1–5 stars and a review. Reviews are stored in **Supabase Free** as **pending**; the database validates input, blocks spam and rate-limits. Only reviews approved on the private `/admin/` page are shown publicly, under the existing testimonials.
**Setup: follow `supabase/README.md`** (one SQL paste + two values in `data/config.js`). Until then the site says reviews are being set up and never shows fake ratings.

## Visual identity (v2)

- **Typography (v3):** Syne for display headings and the hero name, Inter for text (self-hosted in `assets/fonts/`).
- **Textures (v3):** Atlas-style topographic lines (`assets/img/topo.svg`, generated), Amazigh textile motifs (`textile.svg`) and zellige star geometry (`zellige.svg`) at very low opacity.
- **Colors:** deep blue `#123B83` (primary), royal blue `#1D4ED8`, golden yellow `#F5C928` (accent), charcoal `#111318`, warm white `#F3F3EF` — defined at the top of `assets/css/styles.css`.
- **Amazigh geometry:** original line glyphs inspired by Tifinagh (ⵣ yaz, ⵙ yas, ⵅ, ⵜ) and rug motifs, in `assets/js/amazigh.js`. Used for the low-opacity hero pattern, section dividers, the portrait frame's stepped corners and a few animated shapes.
- **Motion system:** `assets/js/motion.js` (GSAP + ScrollTrigger, vendored in `assets/vendor/`): kinetic name, portrait wipe reveal, word-by-word heading reveals, masked media, drawing dividers, subtle parallax, magnetic buttons on desktop. Everything turns off for visitors who prefer reduced motion.
- **Motion craft:** five live micro-demos (kinetic type, 2D motion, shapes, transitions, storytelling) in the Work section.

## Reel thumbnails

Each reel shows its own cover inside its card. By default this comes from the official Instagram embed.
For faster loading, add cover images to `assets/thumbs/` and set `thumbnail` in `data/projects.js` (see `assets/thumbs/README.md`).

## 1. Add your files

| File | Put it here | Until then |
|---|---|---|
| Original portrait (already added — kept untouched; resized WebP copies in `assets/img/` load first) | `assets/yassine-boufares-portrait.png` | A "YB" monogram is shown |
| Your CV as PDF | `assets/Yassine_Boufares_CV.pdf` | The button reads "CV available soon" |

The names must match exactly. If your portrait is a `.jpg`, either rename it or change `portrait:` in `data/profile.js`.
To adjust the crop (without editing the image), change `portraitPosition` in `data/profile.js` — e.g. `"50% 15%"` moves the frame up.

## 2. Run it locally

Requires [Node.js](https://nodejs.org) 18+.

```bash
npm start          # → http://localhost:5173
npm run check      # validates data, the 22 projects, pages and links
```

(Opening `index.html` by double-click won't work — browsers block JS modules on `file://`. Always use `npm start`.)

## 3. Deploy to GitHub Pages

1. Create a new repository on GitHub (e.g. `portfolio`, or `yassineboufares.github.io` for the shortest URL).
2. Push this folder:
   ```bash
   git remote add origin https://github.com/yassineboufares/<repo-name>.git
   git push -u origin main
   ```
3. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. GitHub publishes the site automatically from `main`; `.github/workflows/check.yml` validates every push. Your site will be at
   `https://yassineboufares.github.io/<repo-name>/` (or `https://yassineboufares.github.io/` if the repo is named `yassineboufares.github.io`).

Every push to `main` redeploys automatically. All paths are relative, so the site works at either URL.

## 4. Update content — edit the data files only

| What | File |
|---|---|
| Videos (all 22 + future ones) | `data/projects.js` |
| Portfolio categories | `data/categories.js` |
| Name, summary, metrics, contact, socials, languages, education, availability | `data/profile.js` |
| Work timeline | `data/experience.js` |
| Services | `data/services.js` |
| Software scores, AI tools & Graphic Design (Behance link) | `data/skills.js` |
| Client testimonials (earlier, without stars) | `data/testimonials.js` |
| Reviews backend connection (public URL + key) | `data/config.js` |
| Interface text in 3 languages | `assets/js/i18n.js` |

### Add a new video

Copy one line in `data/projects.js`, give it a unique `id`, the right `category` and paste the link:

```js
{ id: "yt-09", category: "youtube", title: "YouTube Edit 09", platform: "youtube", url: "https://youtu.be/XXXXXXXXXXX", description: "" },
```

- `category`: `"reels"`, `"motion-graphics"` or `"youtube"`
- `platform`: `"instagram"`, `"vimeo"` or `"youtube"`
- Player and thumbnail are generated automatically. Optional overrides: `embedUrl`, `thumbnail` (path to an image), `cleanUrl`.
- To rename "Reel 01" etc., just change `title`. Add a `description` only when you have a real one.

Run `npm run check`, then commit and push.

## 5. How it works

- **Videos stay on YouTube / Vimeo / Instagram.** Nothing is downloaded or re-hosted. Players load only when the visitor presses play (no autoplay, fast pages). If a player fails, the card shows a "Open on …" fallback instead of breaking.
- **Vimeo 03:** the full supplied URL (with the `turnstile` parameter) is kept in data and used for the "Watch on Vimeo" link; the player uses the clean `https://vimeo.com/955023360`.
- **Contact form:** messages are saved in Supabase (table `contact_messages`, migration `supabase/migrations/20261211000000_contact_messages.sql`). Visitors can only send, never read; the database blocks spam and rate-limits. Read, reply to and archive them in `/admin/` → **Messages**. If the database can't be reached, the visitor gets a button to send the same message from their email app.
- **SEO:** `robots.txt`, `sitemap.xml`, canonical URLs and schema.org data (Person, ProfessionalService, breadcrumbs). Update `lastmod` in `sitemap.xml` when you change content.
- **Category pages:** `portfolio/reels/`, `portfolio/motion-graphics/`, `portfolio/youtube/` — real pages with shareable URLs.

## Structure

```
index.html                  Home (hero, about, experience, services, work, featured, testimonials, skills, contact)
portfolio/<category>/       One page per portfolio category
404.html                    Not-found page
data/                       ← all editable content
assets/css/styles.css       Design system (dark glassmorphism)
assets/js/                  site.js (header/footer), home.js, category.js, embeds.js, icons.js,
                            i18n.js (languages), reviews.js, api.js (Supabase), admin.js, motion.js, amazigh.js
admin/                      Private review moderation page
supabase/                   Database migration for reviews (see supabase/README.md)
tests/                      Database (SQL) and browser tests
assets/fonts/               Syne, Inter, Noto Kufi Arabic, IBM Plex Sans Arabic (self-hosted, SIL OFL)
assets/img/                 Favicon, Open Graph image
scripts/                    check.mjs (validation), serve.mjs (local server)
```
