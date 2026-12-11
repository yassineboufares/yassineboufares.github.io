/**
 * Public client reviews.
 * Visitors read published reviews and add their own (no account).
 * Storage: Supabase Free (Postgres + Row Level Security). The database itself
 * validates input, blocks spam and rate-limits — see supabase/migrations.
 */
import { configured, fetchApprovedReviews, submitReview } from "./api.js";
import { t, lang, fmtDate, fmtNumber } from "./i18n.js";
import { icons } from "./icons.js";
import { initMagnetic } from "./motion.js";
import { profile } from "../../data/profile.js";

const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

let cache = null;          // published reviews, kept across language switches (no refetch)
let loadPromise = null;
let formState = { open: false, done: "" };   // done: "" | "published" | "pending"
const PAGE = 6;
let shown = PAGE;
const showOriginal = new Set();

/* ── Stars ─────────────────────────────────────────────── */
const STAR = "M12 2.6l2.9 6 6.5.8-4.8 4.5 1.2 6.5L12 17.3l-5.8 3.1 1.2-6.5-4.8-4.5 6.5-.8z";
export function starsHTML(value, { size = 18, cls = "" } = {}) {
  const v = Math.max(0, Math.min(5, Number(value) || 0));
  const row = (fill) => Array.from({ length: 5 }, () =>
    `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" focusable="false"><path d="${STAR}" ${fill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"'}/></svg>`).join("");
  return `<span class="stars ${cls}" style="--pct:${(v / 5) * 100}%" role="img" aria-label="${esc(t("rev.outOf", { v: fmtNumber(v, Number.isInteger(v) ? 0 : 1) }))}">
    <span class="stars-base">${row(false)}</span><span class="stars-fill">${row(true)}</span></span>`;
}

/* ── Stats ─────────────────────────────────────────────── */
export function computeStats(list) {
  const total = list.length;
  const avg = total ? list.reduce((s, r) => s + Number(r.rating), 0) / total : 0;
  const dist = [5, 4, 3, 2, 1].map((n) => ({ n, count: list.filter((r) => Math.round(Number(r.rating)) === n).length }));
  return { total, avg: Math.round(avg * 10) / 10, dist };
}

/** Text for the visitor's language: an admin-provided translation if there is one, otherwise the original. */
export function pickText(r, want = lang()) {
  const tr = r[`text_${want}`];
  const canTranslate = r.lang && r.lang !== want && tr && tr.trim();
  return canTranslate ? { text: tr, translated: true } : { text: r.body, translated: false };
}
/** Free, no-API fallback: open the review in Google Translate's website. */
const translateLink = (text, to) => `https://translate.google.com/?sl=auto&tl=${to}&op=translate&text=${encodeURIComponent(text.slice(0, 1800))}`;

/* ── Render ────────────────────────────────────────────── */
export function renderReviews(root) {
  if (!root) return;
  // No rating summary is shown until there is at least one published review:
  // an empty "— / 5" with five empty stars reads as a zero rating.
  if (!configured()) {
    root.innerHTML = `
      <div class="rev-top is-single">
        <div class="rev-cta glass reveal">
          <div class="rev-cta-head">
            <div>
              <h3>${t("rf.title")}</h3>
              <p>${t("rev.notOpen")}</p>
            </div>
            <a class="btn btn-glass" href="mailto:${profile.contact.email}">${icons.mail} <span class="btn-label">${t("rev.emailFeedback")}</span></a>
          </div>
        </div>
      </div>`;
    return;
  }
  if (cache) { paint(root); return; }
  root.innerHTML = `<div class="rev-top is-single"><div class="rev-summary glass is-loading" aria-busy="true"><span class="spinner" aria-hidden="true"></span></div></div>`;
  load().then(() => root.isConnected && paint(root)).catch(() => {
    if (!root.isConnected) return;
    root.innerHTML = `<div class="rev-top is-single">${ctaHTML(t("rev.loadError"))}</div>`;
    root.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-in"));
    bindForm(root);
  });
}
function load(force = false) {
  if (force) loadPromise = null;
  loadPromise ??= fetchApprovedReviews().then((rows) => (cache = rows || [])).catch((e) => { loadPromise = null; throw e; });
  return loadPromise;
}

/** Rating summary — only rendered when at least one review is published. */
function summaryHTML(stats) {
  const { total, avg, dist } = stats;
  const max = Math.max(1, ...dist.map((d) => d.count));
  const count = total === 1 ? t("rev.basedOn1") : t("rev.basedOn", { n: total });
  return `
  <div class="rev-summary glass reveal" aria-live="polite">
    <p class="rev-summary-label">${t("rev.average")}</p>
    <div class="rev-avg"><span class="rev-avg-num">${total ? fmtNumber(avg, 1) : "—"}</span><span class="rev-avg-of">/ 5</span></div>
    ${starsHTML(avg, { size: 24, cls: "stars-lg" })}
    ${count ? `<p class="rev-count">${count}</p>` : ""}
    ${total ? `<ul class="rev-dist" role="list">${dist.map((d) => `
      <li><span class="rev-dist-n">${d.n}</span><svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path d="${STAR}" fill="currentColor"/></svg>
      <span class="rev-dist-bar"><i style="--w:${(d.count / max) * 100}%"></i></span><span class="rev-dist-c">${d.count}</span><span class="sr-only">${t("rev.stars", { n: d.n })}</span></li>`).join("")}</ul>` : ""}
  </div>`;
}

function ctaHTML(note = "") {
  if (formState.done) {
    return `<div class="rev-cta glass reveal"><p class="rev-success" role="status" tabindex="-1">${icons.mail} ${t(formState.done === "published" ? "rf.success" : "rf.successPending")}</p></div>`;
  }
  return `
  <div class="rev-cta glass reveal ${formState.open ? "is-open" : ""}">
    ${note ? `<p class="rev-note" aria-live="polite">${note}</p>` : ""}
    <div class="rev-cta-head">
      <div>
        <h3>${t("rf.title")}</h3>
        <p>${t("rf.intro")}</p>
      </div>
      <button class="btn btn-primary rev-open" type="button" aria-expanded="${formState.open}" aria-controls="review-form" ${formState.open ? "hidden" : ""}><span class="btn-label">${t("rev.write")}</span> ${icons.arrow}</button>
    </div>
    <form class="review-form" id="review-form" novalidate ${formState.open ? "" : "hidden"}>
      <div class="field-row">
        <div class="field"><label for="r-name">${t("rf.name")} <span aria-hidden="true">*</span></label>
          <input id="r-name" name="name" type="text" autocomplete="name" maxlength="80" required dir="auto"></div>
        <div class="field"><label for="r-country">${t("rf.country")} <small>(${t("rf.optional")})</small></label>
          <input id="r-country" name="country" type="text" autocomplete="country-name" maxlength="60" dir="auto"></div>
      </div>
      <div class="field">
        <span class="label" id="r-rating-label">${t("rf.rating")} <span aria-hidden="true">*</span></span>
        <div class="star-input-wrap">
          <div class="star-input int" id="r-rating" role="slider" tabindex="0" aria-labelledby="r-rating-label" aria-describedby="r-rating-hint"
               aria-valuemin="1" aria-valuemax="5" aria-valuenow="0" aria-valuetext="${t("rf.ratingNone")}" data-value="">
            ${starsHTML(0, { size: 36, cls: "stars-input" })}
            <span class="star-hits" aria-hidden="true">${[1, 2, 3, 4, 5].map((v) => `<i data-v="${v}"></i>`).join("")}</span>
          </div>
          <output class="star-value" for="r-rating" aria-hidden="true">${t("rf.ratingNone")}</output>
        </div>
        <small class="hint" id="r-rating-hint">${t("rf.ratingHint")}</small>
      </div>
      <div class="field">
        <label for="r-text">${t("rf.review")} <span aria-hidden="true">*</span></label>
        <textarea id="r-text" name="text" rows="5" maxlength="2000" required dir="auto"></textarea>
        <small class="hint counter" aria-live="polite">${t("rf.chars", { n: 0 })}</small>
      </div>
      <div class="hp" aria-hidden="true"><label for="r-website">Website</label><input id="r-website" name="website" type="text" tabindex="-1" autocomplete="off"></div>
      <p class="form-error" id="r-error" role="alert" hidden></p>
      <div class="form-actions">
        <button class="btn btn-ghost rev-cancel" type="button"><span class="btn-label">${t("rf.cancel")}</span></button>
        <button class="btn btn-primary" type="submit"><span class="btn-label">${t("rf.submit")}</span> ${icons.arrow}</button>
      </div>
    </form>
  </div>`;
}

const langName = (code) => t("lang." + code);

function cardHTML(r) {
  const want = lang();
  const p = showOriginal.has(r.id) ? { text: r.body, translated: false } : pickText(r, want);
  const hasTr = r.lang && r.lang !== want && r[`text_${want}`];
  const foreign = !r.lang || r.lang !== want;
  let tr = "";
  if (hasTr) tr = `<span class="review-tr">${p.translated ? t("rev.translatedFrom", { lang: langName(r.lang) }) + " · " : ""}<button type="button" class="link-btn" data-toggle="${esc(r.id)}">${p.translated ? t("rev.showOriginal") : t("rev.showTranslation")}</button></span>`;
  else if (foreign) tr = `<span class="review-tr"><a class="link-btn" href="${translateLink(r.body, want)}" target="_blank" rel="noopener noreferrer">${t("rev.translate")}<span class="sr-only">${t("newtab")}</span></a></span>`;
  return `
  <li>
    <article class="review-card glass" data-id="${esc(r.id)}">
      <header class="review-head">
        <span class="review-avatar" aria-hidden="true">${esc((r.name || "?").trim().charAt(0).toUpperCase())}</span>
        <div>
          <h3 class="review-name" dir="auto">${esc(r.name)}</h3>
          ${r.country ? `<p class="review-country" dir="auto">${esc(r.country)}</p>` : ""}
        </div>
        ${starsHTML(r.rating, { size: 16 })}
      </header>
      <blockquote class="review-text" dir="auto" ${p.translated ? `lang="${want}"` : r.lang ? `lang="${esc(r.lang)}"` : ""}><p>${esc(p.text)}</p></blockquote>
      <footer class="review-foot">
        <time datetime="${esc(r.created_at)}">${fmtDate(r.created_at)}</time>
        ${tr}
      </footer>
    </article>
  </li>`;
}

function paint(root) {
  const list = cache || [];
  const stats = computeStats(list);
  root.innerHTML = `
    ${stats.total ? `<div class="rev-top">${summaryHTML(stats)}${ctaHTML()}</div>` : `<div class="rev-top is-single">${ctaHTML(t("rev.none"))}</div>`}
    ${list.length ? `<ul class="review-grid" role="list">${list.slice(0, shown).map(cardHTML).join("")}</ul>` : ""}
    ${list.length > shown ? `<div class="rev-more"><button class="btn btn-glass" type="button" data-more><span class="btn-label">${t("rev.more")}</span></button></div>` : ""}`;
  root.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-in"));
  root.querySelectorAll("[data-toggle]").forEach((b) => b.addEventListener("click", () => {
    const id = b.dataset.toggle;
    showOriginal.has(id) ? showOriginal.delete(id) : showOriginal.add(id);
    paint(root);
    root.querySelector(`[data-toggle="${CSS.escape(id)}"]`)?.focus();
  }));
  root.querySelector("[data-more]")?.addEventListener("click", () => { shown += PAGE; paint(root); });
  bindForm(root);
  initMagnetic(root);
}

/** Simple language guess for the original text (stored with the review). */
export function guessLang(text) {
  const letters = text.replace(/[^\p{L}]/gu, "");
  const ar = (text.match(/[؀-ۿ]/g) || []).length;
  if (letters.length && ar / letters.length > 0.3) return "ar";
  const s = ` ${text.toLowerCase()} `;
  const fr = (s.match(/[éèêëàâçùûôîï]/g) || []).length * 2 + (s.match(/\s(le|la|les|un|une|des|et|est|très|je|vous|nous|pour|avec|merci|travail|c'est|j'ai|du|au)\s/g) || []).length;
  const en = (s.match(/\s(the|and|is|very|i|you|we|for|with|thank|thanks|work|it's|was|great|of|to|my)\s/g) || []).length;
  return fr > en ? "fr" : en > fr ? "en" : lang();
}

/* ── Form ──────────────────────────────────────────────── */
function bindForm(root) {
  const cta = root.querySelector(".rev-cta");
  const form = root.querySelector("#review-form");
  if (!form) return;
  const openBtn = root.querySelector(".rev-open");
  let startedAt = Date.now();

  openBtn?.addEventListener("click", () => {
    formState.open = true; startedAt = Date.now();
    form.hidden = false; openBtn.hidden = true; openBtn.setAttribute("aria-expanded", "true");
    cta.classList.add("is-open");
    form.querySelector("#r-name").focus();
  });
  root.querySelector(".rev-cancel").addEventListener("click", () => {
    formState.open = false;
    form.hidden = true; openBtn.hidden = false; openBtn.setAttribute("aria-expanded", "false");
    cta.classList.remove("is-open");
    openBtn.focus();
  });

  // Star slider (1–5)
  const slider = form.querySelector("#r-rating");
  const out = form.querySelector(".star-value");
  const stars = slider.querySelector(".stars");
  const show = (v) => stars.style.setProperty("--pct", `${(v / 5) * 100}%`);
  const setVal = (v) => {
    v = Math.max(1, Math.min(5, Math.round(v)));
    slider.dataset.value = v;
    slider.setAttribute("aria-valuenow", v);
    slider.setAttribute("aria-valuetext", `${v} / 5`);
    out.textContent = `${v} / 5`;
    show(v);
    slider.closest(".field").classList.remove("is-invalid");
  };
  slider.querySelectorAll(".star-hits i").forEach((hit) => {
    hit.addEventListener("click", () => setVal(Number(hit.dataset.v)));
    hit.addEventListener("pointerenter", () => show(Number(hit.dataset.v)));
  });
  slider.addEventListener("pointerleave", () => show(Number(slider.dataset.value || 0)));
  slider.addEventListener("keydown", (e) => {
    const cur = Number(slider.dataset.value || 0);
    const rtl = document.documentElement.dir === "rtl";
    const map = { ArrowRight: rtl ? -1 : 1, ArrowUp: 1, ArrowLeft: rtl ? 1 : -1, ArrowDown: -1 };
    if (e.key in map) { e.preventDefault(); setVal((cur || (map[e.key] > 0 ? 0 : 6)) + map[e.key]); }
    else if (e.key === "Home") { e.preventDefault(); setVal(1); }
    else if (e.key === "End") { e.preventDefault(); setVal(5); }
    else if (/^[1-5]$/.test(e.key)) { e.preventDefault(); setVal(Number(e.key)); }
  });

  const text = form.querySelector("#r-text");
  const counter = form.querySelector(".counter");
  text.addEventListener("input", () => (counter.textContent = t("rf.chars", { n: text.value.length })));

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = form.querySelector("#r-error");
    const name = form.name.value.trim(), country = form.country.value.trim(), body = text.value.trim();
    const rating = Number(slider.dataset.value || 0);
    form.querySelectorAll("[aria-invalid]").forEach((i) => i.removeAttribute("aria-invalid"));
    const fail = (msg, el) => { err.textContent = msg; err.hidden = false; if (el) { el.setAttribute("aria-invalid", "true"); el.focus(); } };

    if (!name || !rating || !body) {
      if (!rating) slider.closest(".field").classList.add("is-invalid");
      return fail(t("rf.errRequired"), !name ? form.name : !rating ? slider : text);
    }
    if (name.length < 2 || name.length > 80) return fail(t("rf.errName"), form.name);
    if (country.length > 60) return fail(t("rf.errCountry"), form.country);
    if (body.length < 10 || body.length > 2000) return fail(t("rf.errText"), text);
    if (/(https?:\/\/|www\.)/i.test(`${name} ${country} ${body}`)) return fail(t("rf.errLinks"), text);
    err.hidden = true;

    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.querySelector(".btn-label").textContent = t("rf.sending");
    try {
      const before = (cache || []).length;
      await submitReview({ name, country, rating, body, lang: guessLang(body), hp: form.website.value, form_ms: Date.now() - startedAt });
      // Reload from the database: shows the new review straight away when it is published.
      let published = false;
      try { const rows = await load(true); published = rows.length > before; } catch {}
      formState = { open: false, done: published ? "published" : "pending" };
      paint(root);
      root.querySelector(".rev-success")?.focus();
    } catch (ex) {
      btn.disabled = false;
      btn.querySelector(".btn-label").textContent = t("rf.submit");
      const msg = `${ex?.body?.message || ""} ${ex?.body?.code || ""}`;
      if (/rate_limited|busy/.test(msg)) fail(t("rf.errRate"));
      else if (/duplicate/.test(msg)) fail(t("rf.errDuplicate"));
      else if (/links_not_allowed/.test(msg)) fail(t("rf.errLinks"), text);
      else if (/name_check/.test(msg)) fail(t("rf.errName"), form.name);
      else if (/body_check/.test(msg)) fail(t("rf.errText"), text);
      else if (/country_check/.test(msg)) fail(t("rf.errCountry"), form.country);
      else fail(t("rf.errNetwork"));
    }
  });
}
