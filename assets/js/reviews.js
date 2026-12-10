/**
 * Client reviews — public side.
 * Shows approved reviews (from Supabase) with an average-rating summary,
 * and a no-login submission form. New reviews are stored as "pending"
 * by the submit-review Edge Function and only appear once approved.
 */
import { configured, fetchApprovedReviews, submitReview } from "./api.js";
import { t, L, lang, fmtDate, fmtNumber } from "./i18n.js";
import { services } from "../../data/services.js";
import { icons } from "./icons.js";
import { initMagnetic } from "./motion.js";

const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

let cache = null;          // approved reviews, kept across language switches (no refetch)
let loadPromise = null;
let formState = { open: false, done: false };
const PAGE = 6;
let shown = PAGE;
const showOriginal = new Set();

/* ── Stars ─────────────────────────────────────────────── */
const STAR = "M12 2.6l2.9 6 6.5.8-4.8 4.5 1.2 6.5L12 17.3l-5.8 3.1 1.2-6.5-4.8-4.5 6.5-.8z";
export function starsHTML(value, { size = 18, cls = "" } = {}) {
  const pct = Math.max(0, Math.min(5, Number(value) || 0)) / 5 * 100;
  const row = (fill) => Array.from({ length: 5 }, () =>
    `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" focusable="false"><path d="${STAR}" ${fill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"'}/></svg>`).join("");
  return `<span class="stars ${cls}" style="--pct:${pct}%" role="img" aria-label="${esc(t("rev.outOf", { v: fmtNumber(Number(value) || 0, Number.isInteger(Number(value)) ? 0 : 1) }))}">
    <span class="stars-base">${row(false)}</span><span class="stars-fill">${row(true)}</span></span>`;
}

/* ── Stats ─────────────────────────────────────────────── */
export function computeStats(list) {
  const total = list.length;
  const avg = total ? list.reduce((s, r) => s + Number(r.rating), 0) / total : 0;
  const dist = [5, 4, 3, 2, 1].map((n) => ({ n, count: list.filter((r) => Math.min(5, Math.max(1, Math.floor(Number(r.rating)))) === n).length }));
  return { total, avg: Math.round(avg * 10) / 10, dist };
}

/** Which text to show for the visitor's language (translation → original fallback). */
export function pickText(r, want = lang()) {
  const orig = r.original_lang;
  const translated = r[`text_${want}`];
  const canTranslate = orig && orig !== want && translated && translated.trim();
  return canTranslate ? { text: translated, translated: true, from: orig } : { text: r.original_text, translated: false, from: orig };
}

/* ── Render ────────────────────────────────────────────── */
export function renderReviews(root) {
  if (!root) return;
  if (!configured()) {
    root.innerHTML = `
      <div class="rev-top">
        ${summaryHTML({ total: 0, avg: 0, dist: [] })}
        <div class="rev-cta glass reveal"><p class="rev-closed">${icons.alert} ${t("rev.notOpen")}</p></div>
      </div>`;
    return;
  }
  if (cache) { paint(root); return; }
  root.innerHTML = `<div class="rev-top"><div class="rev-summary glass is-loading" aria-busy="true"><span class="spinner" aria-hidden="true"></span></div></div>`;
  loadPromise ??= fetchApprovedReviews().then((rows) => (cache = rows || [])).catch((e) => { loadPromise = null; throw e; });
  loadPromise.then(() => root.isConnected && paint(root)).catch(() => {
    if (!root.isConnected) return;
    root.innerHTML = `<div class="rev-top">${summaryHTML({ total: 0, avg: 0, dist: [] }, true)}${ctaHTML()}</div>`;
    bindForm(root);
  });
}

function summaryHTML(stats, failed = false) {
  const { total, avg, dist } = stats;
  const max = Math.max(1, ...dist.map((d) => d.count));
  return `
  <div class="rev-summary glass reveal">
    <p class="rev-summary-label">${t("rev.average")}</p>
    <div class="rev-avg"><span class="rev-avg-num">${total ? fmtNumber(avg, 1) : "—"}</span><span class="rev-avg-of">/ 5</span></div>
    ${starsHTML(avg, { size: 24, cls: "stars-lg" })}
    <p class="rev-count">${failed ? t("rev.loadError") : total === 0 ? t("rev.none") : total === 1 ? t("rev.basedOn1") : t("rev.basedOn", { n: total })}</p>
    ${total ? `<ul class="rev-dist" role="list">${dist.map((d) => `
      <li><span class="rev-dist-n">${d.n}</span><svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path d="${STAR}" fill="currentColor"/></svg>
      <span class="rev-dist-bar"><i style="--w:${(d.count / max) * 100}%"></i></span><span class="rev-dist-c">${d.count}</span><span class="sr-only">${t("rev.stars", { n: d.n })}</span></li>`).join("")}</ul>` : ""}
  </div>`;
}

function ctaHTML() {
  if (formState.done) return `<div class="rev-cta glass reveal"><p class="rev-success" role="status" tabindex="-1">${icons.mail} ${t("rf.success")}</p></div>`;
  return `
  <div class="rev-cta glass reveal ${formState.open ? "is-open" : ""}">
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
          <input id="r-name" name="name" type="text" autocomplete="name" maxlength="80" required></div>
        <div class="field"><label for="r-company">${t("rf.company")} <small>(${t("rf.optional")})</small></label>
          <input id="r-company" name="company" type="text" autocomplete="organization" maxlength="120"></div>
      </div>
      <div class="field">
        <span class="label" id="r-rating-label">${t("rf.rating")} <span aria-hidden="true">*</span></span>
        <div class="star-input-wrap">
          <div class="star-input" id="r-rating" role="slider" tabindex="0" aria-labelledby="r-rating-label" aria-describedby="r-rating-hint"
               aria-valuemin="0" aria-valuemax="5" aria-valuenow="0" aria-valuetext="${t("rf.ratingNone")}" data-value="" data-touched="false">
            ${starsHTML(0, { size: 34, cls: "stars-input" })}
            <span class="star-hits" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i data-v="${(i + 1) / 2}"></i>`).join("")}</span>
          </div>
          <button type="button" class="star-zero" data-v="0">0</button>
          <output class="star-value" for="r-rating" aria-hidden="true">${t("rf.ratingNone")}</output>
        </div>
        <small class="hint" id="r-rating-hint">${t("rf.ratingHint")}</small>
      </div>
      <div class="field">
        <label for="r-service">${t("rf.service")} <small>(${t("rf.optional")})</small></label>
        <select id="r-service" name="service">
          <option value="">${t("rf.servicePick")}</option>
          ${services.map((s) => `<option value="${esc(L(s.title, "en"))}">${esc(L(s.title))}</option>`).join("")}
          <option value="Other">${t("rf.other")}</option>
        </select>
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
  const p = showOriginal.has(r.id) ? { text: r.original_text, translated: false, from: r.original_lang, forced: true } : pickText(r);
  const canToggle = (p.translated || p.forced) && r.original_lang && r[`text_${lang()}`];
  const service = r.service ? (services.find((s) => L(s.title, "en") === r.service) ? L(services.find((s) => L(s.title, "en") === r.service).title) : r.service === "Other" ? t("rf.other") : r.service) : "";
  return `
  <li class="reveal">
    <article class="review-card glass" data-id="${esc(r.id)}">
      <header class="review-head">
        <span class="review-avatar" aria-hidden="true">${esc((r.name || "?").trim().charAt(0).toUpperCase())}</span>
        <div>
          <h3 class="review-name" dir="auto">${esc(r.name)}</h3>
          ${r.company ? `<p class="review-company" dir="auto">${esc(r.company)}</p>` : ""}
        </div>
        ${starsHTML(r.rating, { size: 16 })}
      </header>
      <blockquote class="review-text" dir="auto" lang="${p.translated ? lang() : esc(r.original_lang || "")}"><p>${esc(p.text)}</p></blockquote>
      <footer class="review-foot">
        ${service ? `<span class="chip">${esc(service)}</span>` : ""}
        <time datetime="${esc(r.created_at)}">${fmtDate(r.created_at)}</time>
        ${canToggle ? `<span class="review-tr">${p.translated ? t("rev.translatedFrom", { lang: langName(r.original_lang) }) + " · " : ""}<button type="button" class="link-btn" data-toggle="${esc(r.id)}">${p.translated ? t("rev.showOriginal") : t("rev.showTranslation")}</button></span>` : ""}
      </footer>
    </article>
  </li>`;
}

function paint(root) {
  const list = cache || [];
  const stats = computeStats(list);
  root.innerHTML = `
    <div class="rev-top">${summaryHTML(stats)}${ctaHTML()}</div>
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

/* ── Form ──────────────────────────────────────────────── */
function bindForm(root) {
  const cta = root.querySelector(".rev-cta");
  const form = root.querySelector("#review-form");
  if (!form) return;
  const openBtn = root.querySelector(".rev-open");
  const startedAt = Date.now();

  openBtn?.addEventListener("click", () => {
    formState.open = true;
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

  // Star slider (0–5, half steps)
  const slider = form.querySelector("#r-rating");
  const out = form.querySelector(".star-value");
  const stars = slider.querySelector(".stars");
  const show = (v) => stars.style.setProperty("--pct", `${(v / 5) * 100}%`);
  const setVal = (v) => {
    v = Math.max(0, Math.min(5, Math.round(v * 2) / 2));
    slider.dataset.value = v; slider.dataset.touched = "true";
    slider.setAttribute("aria-valuenow", v);
    const label = `${fmtNumber(v, Number.isInteger(v) ? 0 : 1)} / 5`;
    slider.setAttribute("aria-valuetext", label);
    out.textContent = label;
    show(v);
    slider.closest(".field").classList.remove("is-invalid");
  };
  slider.querySelectorAll(".star-hits i").forEach((hit) => {
    hit.addEventListener("click", () => setVal(Number(hit.dataset.v)));
    hit.addEventListener("pointerenter", () => show(Number(hit.dataset.v)));
  });
  slider.addEventListener("pointerleave", () => show(Number(slider.dataset.value || 0)));
  form.querySelector(".star-zero").addEventListener("click", () => setVal(0));
  slider.addEventListener("keydown", (e) => {
    const cur = Number(slider.dataset.value || 0);
    const rtl = document.documentElement.dir === "rtl";
    const map = { ArrowRight: rtl ? -0.5 : 0.5, ArrowUp: 0.5, ArrowLeft: rtl ? 0.5 : -0.5, ArrowDown: -0.5 };
    if (e.key in map) { e.preventDefault(); setVal(cur + map[e.key]); }
    else if (e.key === "Home") { e.preventDefault(); setVal(0); }
    else if (e.key === "End") { e.preventDefault(); setVal(5); }
    else if (/^[0-5]$/.test(e.key)) { e.preventDefault(); setVal(Number(e.key)); }
  });

  const text = form.querySelector("#r-text");
  const counter = form.querySelector(".counter");
  text.addEventListener("input", () => (counter.textContent = t("rf.chars", { n: text.value.length })));

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = form.querySelector("#r-error");
    const name = form.name.value.trim(), company = form.company.value.trim(), body = text.value.trim();
    const touched = slider.dataset.touched === "true";
    const rating = Number(slider.dataset.value || 0);
    form.querySelectorAll("[aria-invalid]").forEach((i) => i.removeAttribute("aria-invalid"));
    const fail = (msg, el) => { err.textContent = msg; err.hidden = false; if (el) { el.setAttribute("aria-invalid", "true"); el.focus(); } };

    if (!name || !touched || !body) {
      if (!touched) slider.closest(".field").classList.add("is-invalid");
      return fail(t("rf.errRequired"), !name ? form.name : !touched ? slider : text);
    }
    if (name.length < 2 || name.length > 80) return fail(t("rf.errName"), form.name);
    if (body.length < 10 || body.length > 2000) return fail(t("rf.errText"), text);
    if (/(https?:\/\/|www\.)/i.test(body)) return fail(t("rf.errLinks"), text);
    err.hidden = true;

    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.querySelector(".btn-label").textContent = t("rf.sending");
    try {
      await submitReview({
        name, company, rating, service: form.service.value, text: body,
        site_lang: lang(), website: form.website.value, elapsed_ms: Date.now() - startedAt,
      });
      formState = { open: false, done: true };
      cta.outerHTML = ctaHTML();
      root.querySelector(".rev-success")?.focus?.();
    } catch (ex) {
      btn.disabled = false;
      btn.querySelector(".btn-label").textContent = t("rf.submit");
      const code = ex?.status;
      const field = ex?.body?.field;
      if (code === 429) fail(t("rf.errRate"));
      else if (code === 400 && field === "name") fail(t("rf.errName"), form.name);
      else if (code === 400 && field === "text") fail(t("rf.errText"), text);
      else if (code === 400 && field === "links") fail(t("rf.errLinks"), text);
      else if (code === 400) fail(t("rf.errRequired"));
      else fail(t("rf.errNetwork"));
    }
  });
}
