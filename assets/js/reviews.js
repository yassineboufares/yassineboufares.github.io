/**
 * Public client reviews.
 * Visitors read approved reviews and add their own (no account) in a form that opens
 * in a modal on the page. Storage: Supabase Free (Postgres + Row Level Security).
 * The database validates input, blocks spam, rate-limits and stores every new review
 * as "pending": it is shown only after approval in /admin/.
 */
import { configured, fetchApprovedReviews, submitReview } from "./api.js";
import { t, lang, L, fmtDate, fmtNumber } from "./i18n.js";
import { icons } from "./icons.js";
import { initMagnetic } from "./motion.js";
import { services } from "../../data/services.js";

const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

let cache = null;          // approved reviews, kept across language switches (no refetch)
let loadPromise = null;
let submitted = false;     // a review was sent in this visit (shows the "pending approval" note)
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

/** Text for the visitor's language: a stored translation if there is one, otherwise the original. */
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
  if (!configured()) {
    // No backend connected: say so plainly (no mailto, no fake form, no empty rating box).
    root.innerHTML = `<div class="rev-top is-single">${ctaHTML(t("rev.notOpen"), { closed: true })}</div>`;
    return;
  }
  if (cache) { paint(root); return; }
  root.innerHTML = `<div class="rev-top is-single"><div class="rev-summary glass is-loading" aria-busy="true"><span class="spinner" aria-hidden="true"></span></div></div>`;
  load().then(() => root.isConnected && paint(root)).catch(() => {
    if (!root.isConnected) return;
    root.innerHTML = `<div class="rev-top is-single">${ctaHTML(t("rev.loadError"))}</div>`;
    root.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-in"));
    bindCta(root);
  });
}
function load(force = false) {
  if (force) loadPromise = null;
  loadPromise ??= fetchApprovedReviews().then((rows) => (cache = rows || [])).catch((e) => { loadPromise = null; throw e; });
  return loadPromise;
}

/** Rating summary — only rendered when at least one review is approved. */
function summaryHTML(stats) {
  const { total, avg, dist } = stats;
  const max = Math.max(1, ...dist.map((d) => d.count));
  const count = total === 1 ? t("rev.basedOn1") : t("rev.basedOn", { n: total });
  return `
  <div class="rev-summary glass reveal" aria-live="polite">
    <p class="rev-summary-label">${t("rev.average")}</p>
    <div class="rev-avg"><span class="rev-avg-num">${fmtNumber(avg, 1)}</span><span class="rev-avg-of">/ 5</span></div>
    ${starsHTML(avg, { size: 24, cls: "stars-lg" })}
    <p class="rev-count">${count}</p>
    <ul class="rev-dist" role="list">${dist.map((d) => `
      <li><span class="rev-dist-n">${d.n}</span><svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path d="${STAR}" fill="currentColor"/></svg>
      <span class="rev-dist-bar"><i style="--w:${(d.count / max) * 100}%"></i></span><span class="rev-dist-c">${d.count}</span><span class="sr-only">${t("rev.stars", { n: d.n })}</span></li>`).join("")}</ul>
  </div>`;
}

/** "Share your experience" card. The button opens the review form in a modal on this page. */
function ctaHTML(note = "", { closed = false } = {}) {
  return `
  <div class="rev-cta glass reveal">
    ${note ? `<p class="rev-note" aria-live="polite">${note}</p>` : ""}
    ${submitted ? `<p class="rev-success" role="status" tabindex="-1">${icons.alert} ${t("rf.successPending")}</p>` : ""}
    <div class="rev-cta-head">
      <div>
        <h3>${t("rf.title")}</h3>
        <p>${t("rf.intro")}</p>
      </div>
      ${closed ? "" : `<button class="btn btn-primary rev-open" type="button" aria-haspopup="dialog" aria-controls="review-modal"><span class="btn-label">${t("rev.write")}</span> ${icons.arrow}</button>`}
    </div>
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
          ${r.service ? `<p class="review-service" dir="auto">${esc(r.service)}</p>` : ""}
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
    ${stats.total ? `<div class="rev-top">${summaryHTML(stats)}${ctaHTML()}</div>` : `<div class="rev-top is-single">${ctaHTML()}</div>`}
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
  bindCta(root);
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

/* ── Modal form ────────────────────────────────────────── */
function modalHTML() {
  return `
  <dialog class="review-modal" id="review-modal" aria-labelledby="rm-title" aria-describedby="rm-intro">
    <form class="review-form glass" id="review-form" novalidate method="dialog">
      <header class="rm-head">
        <div>
          <h2 id="rm-title">${t("rf.title")}</h2>
          <p id="rm-intro">${t("rf.intro")}</p>
        </div>
        <button class="rm-close" type="button" data-close aria-label="${esc(t("rf.close"))}">${icons.close}</button>
      </header>
      <div class="field-row">
        <div class="field"><label for="r-name">${t("rf.name")} <span aria-hidden="true">*</span></label>
          <input id="r-name" name="name" type="text" autocomplete="name" maxlength="80" required dir="auto"></div>
        <div class="field"><label for="r-service">${t("rf.service")} <small>(${t("rf.optional")})</small></label>
          <select id="r-service" name="service">
            <option value="">${t("rf.servicePick")}</option>
            ${services.map((s) => `<option>${esc(L(s.title))}</option>`).join("")}
            <option>${t("rf.other")}</option>
          </select></div>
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
        <button class="btn btn-ghost" type="button" data-close><span class="btn-label">${t("rf.cancel")}</span></button>
        <button class="btn btn-primary" type="submit"><span class="btn-label">${t("rf.submit")}</span> ${icons.arrow}</button>
      </div>
    </form>
  </dialog>`;
}

/** Wire the "Write a review" button: build a fresh modal (in the current language) and open it. */
function bindCta(root) {
  root.querySelector(".rev-open")?.addEventListener("click", (e) => openModal(root, e.currentTarget));
}

function openModal(root, opener) {
  document.getElementById("review-modal")?.remove();
  document.body.insertAdjacentHTML("beforeend", modalHTML());
  const dialog = document.getElementById("review-modal");
  const form = dialog.querySelector("#review-form");
  const startedAt = Date.now();

  const close = () => {
    dialog.classList.add("is-closing");
    setTimeout(() => { dialog.close(); dialog.remove(); (document.contains(opener) ? opener : root.querySelector(".rev-open"))?.focus(); }, 180);
  };
  dialog.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", close));
  dialog.addEventListener("cancel", (e) => { e.preventDefault(); close(); });              // Esc
  dialog.addEventListener("click", (e) => { if (e.target === dialog) close(); });           // click on the backdrop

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
    const name = form.name.value.trim(), service = form.service.value, body = text.value.trim();
    const rating = Number(slider.dataset.value || 0);
    form.querySelectorAll("[aria-invalid]").forEach((i) => i.removeAttribute("aria-invalid"));
    const fail = (msg, el) => { err.textContent = msg; err.hidden = false; if (el) { el.setAttribute("aria-invalid", "true"); el.focus(); } };

    if (!name || !rating || !body) {
      if (!rating) slider.closest(".field").classList.add("is-invalid");
      return fail(t("rf.errRequired"), !name ? form.name : !rating ? slider : text);
    }
    if (name.length < 2 || name.length > 80) return fail(t("rf.errName"), form.name);
    if (body.length < 10 || body.length > 2000) return fail(t("rf.errText"), text);
    if (/(https?:\/\/|www\.)/i.test(`${name} ${body}`)) return fail(t("rf.errLinks"), text);
    if (Date.now() - startedAt < 3000) return fail(t("rf.errFast"));
    err.hidden = true;

    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.querySelector(".btn-label").textContent = t("rf.sending");
    try {
      await submitReview({ name, service, rating, body, lang: guessLang(body), hp: form.website.value, form_ms: Date.now() - startedAt });
      submitted = true;
      close();
      cache ? paint(root) : renderReviews(root);
      root.querySelector(".rev-success")?.focus();
    } catch (ex) {
      btn.disabled = false;
      btn.querySelector(".btn-label").textContent = t("rf.submit");
      const msg = `${ex?.body?.message || ""} ${ex?.body?.code || ""}`;
      if (/rate_limited|busy/.test(msg)) fail(t("rf.errRate"));
      else if (/duplicate/.test(msg)) fail(t("rf.errDuplicate"));
      else if (/too_fast/.test(msg)) fail(t("rf.errFast"));
      else if (/links_not_allowed/.test(msg)) fail(t("rf.errLinks"), text);
      else if (/name_check/.test(msg)) fail(t("rf.errName"), form.name);
      else if (/body_check/.test(msg)) fail(t("rf.errText"), text);
      else fail(t("rf.errNetwork"));
    }
  });

  dialog.showModal();
  requestAnimationFrame(() => dialog.classList.add("is-open"));
  form.querySelector("#r-name").focus();
}
