/**
 * Pre-deploy check (`npm run check`). The site is plain static HTML/CSS/JS,
 * so "building" means validating that data, pages and assets are consistent.
 * Exits with code 1 on errors; missing portrait/CV are warnings only.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const load = (f) => import(pathToFileURL(join(root, "data", f)).href);
const errors = [], warnings = [];
const err = (m) => errors.push(m), warn = (m) => warnings.push(m);

const { projects } = await load("projects.js");
const { categories } = await load("categories.js");
const { profile } = await load("profile.js");
const { experience } = await load("experience.js");
const { services } = await load("services.js");
const { software, aiTools, design = [] } = await load("skills.js");
const { testimonials } = await load("testimonials.js");

// ── Projects ───────────────────────────────────────────────
const expected = { reels: 7, "motion-graphics": 7, youtube: 8 };
const slugs = new Set(categories.map((c) => c.slug));
const ids = new Set();
for (const p of projects) {
  if (ids.has(p.id)) err(`Duplicate project id: ${p.id}`);
  ids.add(p.id);
  if (!slugs.has(p.category)) err(`${p.id}: unknown category "${p.category}"`);
  if (!p.title) err(`${p.id}: missing title`);
  if (p.platform === "local") {
    if (!existsSync(join(root, p.url))) err(`${p.id}: video not found at ${p.url}`);
    else if (statSync(join(root, p.url)).size > 25 * 1024 * 1024) warn(`${p.id}: ${p.url} is over 25 MB (GitHub web upload limit) — compress it`);
  } else try { new URL(p.url); } catch { err(`${p.id}: invalid url`); }
  const src = p.cleanUrl || p.url;
  const ok = {
    youtube: /(?:youtu\.be\/|v=)[A-Za-z0-9_-]{11}/,
    vimeo: /vimeo\.com\/\d+/,
    instagram: /instagram\.com\/(?:reel|p|tv)\/[A-Za-z0-9_-]+/,
    local: /\.(mp4|webm|m4v)$/i,
  }[p.platform];
  if (p.thumbnail && !/^https?:/.test(p.thumbnail) && !existsSync(join(root, p.thumbnail))) err(`${p.id}: thumbnail not found at ${p.thumbnail}`);
  if (!ok) err(`${p.id}: unknown platform "${p.platform}"`);
  else if (!ok.test(src)) err(`${p.id}: cannot extract a ${p.platform} id from ${src}`);
}
for (const [slug, n] of Object.entries(expected)) {
  const got = projects.filter((p) => p.category === slug).length;
  if (got < n) err(`Category ${slug}: expected at least ${n} projects, found ${got}`);
}
if (projects.length < 22) err(`Expected at least 22 projects, found ${projects.length}`);
const mg3 = projects.find((p) => p.id === "mg-03");
if (!mg3?.url.startsWith("https://vimeo.com/955023360?turnstile=") || mg3.cleanUrl !== "https://vimeo.com/955023360")
  err("mg-03 must keep the full supplied Vimeo URL plus the clean fallback");
if (projects.filter((p) => p.featured).length !== 1) err("Exactly one project should be featured");

// ── Category pages ─────────────────────────────────────────
for (const c of categories) {
  const page = join(root, "portfolio", c.slug, "index.html");
  if (!existsSync(page)) err(`Missing page for category ${c.slug}: portfolio/${c.slug}/index.html`);
  else if (!readFileSync(page, "utf8").includes(`data-category="${c.slug}"`)) err(`portfolio/${c.slug}/index.html has wrong data-category`);
}

// ── Other data ─────────────────────────────────────────────
if (experience.length !== 5) warn(`Experience has ${experience.length} entries (CV lists 5)`);
if (services.length !== 6) warn(`Services has ${services.length} entries (CV lists 6)`);
if (!software.length || !aiTools.length) err("Skills: software and AI tools must both be listed");
for (const d of design) {
  try { new URL(d.url); } catch { err(`Design: invalid link for ${d.project}`); }
  if (!d.images?.length) err(`Design: ${d.project} has no images`);
  for (const img of [d.cover, ...(d.images || [])]) if (img && !existsSync(join(root, img))) err(`Design: image not found at ${img}`);
}
if (!testimonials.length) warn("No testimonials");
for (const k of ["email", "phoneHref", "whatsapp"]) if (!profile.contact[k]) err(`profile.contact.${k} is missing`);
for (const s of profile.social) try { new URL(s.url); } catch { err(`Invalid social URL: ${s.id}`); }

// ── Local references in HTML ───────────────────────────────
const htmlFiles = [];
(function walk(dir) {
  for (const f of readdirSync(dir)) {
    if (f.startsWith(".") || f === "node_modules") continue;
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p); else if (f.endsWith(".html")) htmlFiles.push(p);
  }
})(root);
for (const file of htmlFiles) {
  const html = readFileSync(file, "utf8");
  for (const [, ref] of html.matchAll(/(?:href|src)="([^"#]+)"/g)) {
    if (/^(https?:|mailto:|tel:|data:|\/$)/.test(ref)) continue;
    const target = join(dirname(file), ref.split("?")[0]);
    if (!existsSync(target)) err(`${file.replace(root + "/", "")}: broken reference "${ref}"`);
  }
}
// JS module imports
for (const f of readdirSync(join(root, "assets/js"))) {
  const src = readFileSync(join(root, "assets/js", f), "utf8");
  for (const [, ref] of src.matchAll(/from\s+"(\.[^"]+)"/g))
    if (!existsSync(join(root, "assets/js", ref))) err(`assets/js/${f}: missing import ${ref}`);
}

// ── SEO language pages (generated by scripts/seo.mjs) ─────
{
  const { buildPages } = await import(pathToFileURL(join(root, "scripts/seo.mjs")).href);
  for (const [p, html] of Object.entries(buildPages()))
    if (!existsSync(join(root, p)) || readFileSync(join(root, p), "utf8") !== html) err(`${p} is out of date — run \`npm run seo\``);
  for (const f of ["sitemap.xml", "robots.txt"]) if (!existsSync(join(root, f))) err(`Missing ${f}`);
}

// ── Owner-supplied assets ──────────────────────────────────
if (!existsSync(join(root, profile.portrait))) warn(`Portrait not found — add the original CV portrait at ${profile.portrait} (a placeholder monogram is shown until then)`);
if (!existsSync(join(root, profile.cv))) warn(`CV PDF not found — add it at ${profile.cv} (the Download CV button shows "CV available soon" until then)`);

const liveReels = projects.filter((p) => p.platform === "instagram" && !p.thumbnail).length;
if (liveReels) warn(`${liveReels} reel(s) use the live Instagram cover. For faster pages, add images to assets/thumbs/ and set \`thumbnail\` in data/projects.js`);
for (const v of ["gsap.min.js", "ScrollTrigger.min.js"]) if (!existsSync(join(root, "assets/vendor", v))) err(`Missing assets/vendor/${v}`);

// ── Report ─────────────────────────────────────────────────
const counts = categories.map((c) => `${c.title?.en ?? c.title}:${projects.filter((p) => p.category === c.slug).length}`).join(" · ");
console.log(`\n✔ ${projects.length} projects — ${counts}`);
console.log(`✔ ${htmlFiles.length} HTML pages checked`);
warnings.forEach((w) => console.log(`⚠ ${w}`));
errors.forEach((e) => console.error(`✖ ${e}`));
if (errors.length) { console.error(`\n${errors.length} error(s). Fix before deploying.`); process.exit(1); }
console.log("\nAll checks passed — ready for GitHub Pages.\n");
