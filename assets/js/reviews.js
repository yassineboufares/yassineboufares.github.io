/**
 * Testimonials carousel + public client reviews.
 * The carousel shows the existing testimonials and every approved review (no photos/avatars).
 * Visitors add a review in a modal form (no account, no email app). Storage: Supabase Free
 * (Postgres + Row Level Security). The database validates input, blocks spam, rate-limits and
 * stores every new review as "pending": it is shown only after approval in /admin/.
 * Rating is optional: 0 = no rating.
 */
import { configured, fetchApprovedReviews, submitReview } from "./api.js";
import { t, lang, L, fmtDate, fmtNumber } from "./i18n.js";
import { icons } from "./icons.js";
import { initMagnetic, reduceMotion, animateScope } from "./motion.js";
import { services } from "../../data/services.js";

const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

let cache = null;          // approved reviews, kept across language switches (no refetch)
let loadPromise = null;
let submitted = false;     // a review was sent in this visit (shows the "pending approval" note)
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

/* ── Stats (rated reviews only: 0 means "no rating") ──── */
export function computeStats(list) {
  const rated = list.filter((r) => Number(r.rating) > 0);
  const total = rated.length;
  const avg = total ? rated.reduce((s, r) => s + Number(r.rating), 0) / total : 0;
  return { total, avg: Math.round(avg * 10) / 10 };
}

/** Text for the visitor's language: a stored translation if there is one, otherwise the original. */
export function pickText(r, want = lang()) {
  const tr = r[`text_${want}`];
  const canTranslate = r.lang && r.lang !== want && tr && tr.trim();
  return canTranslate ? { text: tr, translated: true } : { text: r.body, translated: false };
}
const translateLink = (text, to) => `https://translate.google.com/?sl=auto&tl=${to}&op=translate&text=${encodeURIComponent(text.slice(0, 1800))}`;
const langName = (code) => t("lang." + code);

/* ── Render ────────────────────────────────────────────── */
let opts = { testimonials: [], nav: null };
export function renderReviews(root, options = {}) {
  if (!root) return;
  opts = { ...opts, ...options };
  if (!configured()) { paint(root, { closed: true }); return; }
  if (cache) { paint(root); return; }
  paint(root, { loading: true });
  load().then(() => root.isConnected && paint(root, { animate: true })).catch(() => root.isConnected && paint(root, { note: t("rev.loadError"), animate: true }));
}
function load(force = false) {
  if (force) loadPromise = null;
  loadPromise ??= fetchApprovedReviews().then((rows) => (cache = rows || [])).catch((e) => { loadPromise = null; throw e; });
  return loadPromise;
}

/** Existing testimonial (data/testimonials.js) as a carousel card. */
function staticCard(x) {
  return `
  <li class="t-slide">
    <figure class="t-card glass">
      <span class="t-quote" aria-hidden="true">${icons.quote}</span>
      <blockquote class="t-text"><p>${esc(L(x.quote))}</p></blockquote>
      <figcaption class="t-who">
        <b>${x.author ? esc(x.author) : t("rev.client")}</b>
        <span>${esc(L(x.context))}</span>
      </figcaption>
    </figure>
  </li>`;
}

/** Approved public review as a carousel card. */
function reviewCard(r) {
  const want = lang();
  const p = showOriginal.has(r.id) ? { text: r.body, translated: false } : pickText(r, want);
  const hasTr = r.lang && r.lang !== want && r[`text_${want}`];
  const foreign = !r.lang || r.lang !== want;
  let tr = "";
  if (hasTr) tr = `<span class="review-tr">${p.translated ? t("rev.translatedFrom", { lang: langName(r.lang) }) + " · " : ""}<button type="button" class="link-btn" data-toggle="${esc(r.id)}">${p.translated ? t("rev.showOriginal") : t("rev.showTranslation")}</button></span>`;
  else if (foreign) tr = `<span class="review-tr"><a class="link-btn" href="${translateLink(r.body, want)}" target="_blank" rel="noopener noreferrer">${t("rev.translate")}<span class="sr-only">${t("newtab")}</span></a></span>`;
  const rating = Number(r.rating) || 0;
  return `
  <li class="t-slide">
    <article class="t-card glass" data-id="${esc(r.id)}">
      ${rating > 0 ? starsHTML(rating, { size: 17, cls: "t-stars" }) : `<span class="t-quote" aria-hidden="true">${icons.quote}</span>`}
      <blockquote class="t-text" dir="auto" ${p.translated ? `lang="${want}"` : r.lang ? `lang="${esc(r.lang)}"` : ""}><p>${esc(p.text)}</p></blockquote>
      <footer class="t-who">
        <b dir="auto">${esc(r.name)}</b>
        ${r.service ? `<span dir="auto">${esc(r.service)}</span>` : ""}
        <span class="t-foot"><time datetime="${esc(r.created_at)}">${fmtDate(r.created_at)}</time>${tr ? " · " + tr : ""}</span>
      </footer>
    </article>
  </li>`;
}

/** "Share your experience" card; the button opens the review form in a modal on this page. */
function ctaHTML({ closed = false, note = "", stats = null } = {}) {
  return `
  <div class="rev-cta glass reveal">
    ${note ? `<p class="rev-note" aria-live="polite">${note}</p>` : ""}
    ${submitted ? `<p class="rev-success" role="status" tabindex="-1">${icons.alert} ${t("rf.success")}</p>` : ""}
    <div class="rev-cta-head">
      <div>
        <h3>${t("rf.title")}</h3>
        <p>${closed ? t("rev.notOpen") : t("rf.intro")}</p>
      </div>
      ${stats?.total ? `<div class="rev-score" aria-label="${esc(t("rev.average"))}"><b>${fmtNumber(stats.avg, 1)}</b>${starsHTML(stats.avg, { size: 16 })}<small>${stats.total === 1 ? t("rev.basedOn1") : t("rev.basedOn", { n: stats.total })}</small></div>` : ""}
      ${closed ? "" : `<button class="btn btn-primary rev-open" type="button" aria-haspopup="dialog" aria-controls="review-modal"><span class="btn-label">${t("rev.write")}</span> ${icons.arrow}</button>`}
    </div>
  </div>`;
}

function paint(root, { closed = false, loading = false, note = "", animate = false } = {}) {
  const list = cache || [];
  const stats = computeStats(list);
  root.innerHTML = `
    <div class="t-carousel" data-carousel>
      <ul class="t-track" role="list" tabindex="0" aria-label="${esc(t("rev.title"))}" data-stagger data-from="side">
        ${opts.testimonials.map(staticCard).join("")}
        ${list.map(reviewCard).join("")}
        ${loading ? `<li class="t-slide t-slide-loading" aria-hidden="true"><div class="t-card glass"><span class="spinner"></span></div></li>` : ""}
      </ul>
      <div class="t-progress" aria-hidden="true"><span></span></div>
    </div>
    ${ctaHTML({ closed, note, stats })}`;
  root.querySelectorAll("[data-toggle]").forEach((b) => b.addEventListener("click", () => {
    const id = b.dataset.toggle;
    showOriginal.has(id) ? showOriginal.delete(id) : showOriginal.add(id);
    const x = root.querySelector(".t-track").scrollLeft;
    paint(root);
    root.querySelector(".t-track").scrollLeft = x;
    root.querySelector(`[data-toggle="${CSS.escape(id)}"]`)?.focus();
  }));
  // first paint is animated with the rest of the page; after the reviews load, the new cards
  // animate in when they come into view; later repaints (translation toggle) appear as they are
  if (root.dataset.painted && animate) animateScope(root);
  else if (root.dataset.painted) root.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-in"));
  root.dataset.painted = "1";
  initCarousel(root.querySelector("[data-carousel]"), opts.nav);
  root.querySelector(".rev-open")?.addEventListener("click", (e) => openModal(root, e.currentTarget));
  initMagnetic(root);
}

/* ── Carousel: native scroll-snap (touch swipe for free) + arrows, drag, progress ── */
function initCarousel(car, nav) {
  if (!car) return;
  const track = car.querySelector(".t-track");
  const bar = car.querySelector(".t-progress span");
  const rtl = () => document.documentElement.dir === "rtl";
  const pos = () => Math.abs(track.scrollLeft);                  // RTL scrollLeft is negative
  const max = () => Math.max(0, track.scrollWidth - track.clientWidth);
  const step = () => (track.querySelector(".t-slide")?.getBoundingClientRect().width || 300) + parseFloat(getComputedStyle(track).columnGap || 0);
  const update = () => {
    const m = max(), p = pos();
    bar.style.transform = `scaleX(${m ? Math.min(1, (p + track.clientWidth) / track.scrollWidth) : 1})`;
    nav?.querySelector('[data-dir="-1"]')?.toggleAttribute("disabled", p < 4);
    nav?.querySelector('[data-dir="1"]')?.toggleAttribute("disabled", p > m - 4);
    nav?.classList.toggle("is-hidden", m < 4);
  };
  const go = (dir) => track.scrollBy({ left: dir * step() * (rtl() ? -1 : 1), behavior: reduceMotion ? "auto" : "smooth" });
  if (nav) nav.querySelectorAll("[data-dir]").forEach((b) => { b.onclick = () => go(Number(b.dataset.dir)); });
  track.addEventListener("scroll", update, { passive: true });
  track.addEventListener("scrollend", update);
  track.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); go((e.key === "ArrowRight" ? 1 : -1) * (rtl() ? -1 : 1)); }
  });
  // mouse drag on desktop (touch uses native swipe)
  let drag = null;
  track.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || e.target.closest("a, button")) return;
    drag = { x: e.clientX, left: track.scrollLeft };
    track.setPointerCapture(e.pointerId);
    track.classList.add("is-dragging");
  });
  track.addEventListener("pointermove", (e) => { if (drag) track.scrollLeft = drag.left - (e.clientX - drag.x); });
  const endDrag = () => { if (!drag) return; drag = null; track.classList.remove("is-dragging"); };
  track.addEventListener("pointerup", endDrag);
  track.addEventListener("pointercancel", endDrag);
  new ResizeObserver(update).observe(track);
  update();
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
        <span class="label" id="r-rating-label">${t("rf.rating")} <small>(${t("rf.optional")})</small></span>
        <div class="star-input-wrap">
          <div class="star-input int" id="r-rating" role="slider" tabindex="0" aria-labelledby="r-rating-label" aria-describedby="r-rating-hint"
               aria-valuemin="0" aria-valuemax="5" aria-valuenow="0" aria-valuetext="${t("rf.ratingNone")}" data-value="0">
            ${starsHTML(0, { size: 36, cls: "stars-input" })}
            <span class="star-hits" aria-hidden="true">${[1, 2, 3, 4, 5].map((v) => `<i data-v="${v}"></i>`).join("")}</span>
          </div>
          <output class="star-value" for="r-rating" aria-hidden="true">${t("rf.ratingNone")}</output>
          <button class="star-zero" type="button" data-zero hidden>${t("rf.clearRating")}</button>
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
  dialog.addEventListener("cancel", (e) => { e.preventDefault(); close(); });
  dialog.addEventListener("click", (e) => { if (e.target === dialog) close(); });

  // Star rating 0–5 (0 = no rating). Clicking the selected star again clears it.
  const slider = form.querySelector("#r-rating");
  const out = form.querySelector(".star-value");
  const stars = slider.querySelector(".stars");
  const zero = form.querySelector("[data-zero]");
  const show = (v) => stars.style.setProperty("--pct", `${(v / 5) * 100}%`);
  const setVal = (v) => {
    v = Math.max(0, Math.min(5, Math.round(v)));
    slider.dataset.value = v;
    slider.setAttribute("aria-valuenow", v);
    slider.setAttribute("aria-valuetext", v ? `${v} / 5` : t("rf.ratingNone"));
    out.textContent = v ? `${v} / 5` : t("rf.ratingNone");
    zero.hidden = !v;
    show(v);
    if (v && !reduceMotion) {
      const svg = stars.querySelectorAll(".stars-fill svg")[v - 1];
      svg?.animate([{ transform: "scale(1)" }, { transform: "scale(1.35)" }, { transform: "scale(1)" }], { duration: 380, easing: "cubic-bezier(.16,1,.3,1)" });
    }
  };
  slider.querySelectorAll(".star-hits i").forEach((hit) => {
    hit.addEventListener("click", () => { const v = Number(hit.dataset.v); setVal(Number(slider.dataset.value) === v ? 0 : v); });
    hit.addEventListener("pointerenter", () => show(Number(hit.dataset.v)));
  });
  slider.addEventListener("pointerleave", () => show(Number(slider.dataset.value || 0)));
  zero.addEventListener("click", () => { setVal(0); slider.focus(); });
  slider.addEventListener("keydown", (e) => {
    const cur = Number(slider.dataset.value || 0);
    const rtl = document.documentElement.dir === "rtl";
    const map = { ArrowRight: rtl ? -1 : 1, ArrowUp: 1, ArrowLeft: rtl ? 1 : -1, ArrowDown: -1 };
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
    const name = form.name.value.trim(), service = form.service.value, body = text.value.trim();
    const rating = Number(slider.dataset.value || 0);
    form.querySelectorAll("[aria-invalid]").forEach((i) => i.removeAttribute("aria-invalid"));
    const fail = (msg, el) => { err.textContent = msg; err.hidden = false; if (el) { el.setAttribute("aria-invalid", "true"); el.focus(); } };

    if (!name || !body) return fail(t("rf.errRequired"), !name ? form.name : text);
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
      // reload from the database so the new review, the count and the average update without a page reload
      try { await load(true); } catch {}
      paint(root);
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
