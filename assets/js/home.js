import { profile } from "../../data/profile.js";
import { experience } from "../../data/experience.js";
import { services } from "../../data/services.js";
import { software, aiTools, design } from "../../data/skills.js";
import { testimonials } from "../../data/testimonials.js";
import { projects } from "../../data/projects.js";
import { categories } from "../../data/categories.js";
import { icons } from "./icons.js";
import { videoCard, initEmbeds, resolve } from "./embeds.js";
import { ROOT, asset, esc, initScrollSpy, initCvButtons, onLangChange } from "./site.js";
import { glyph, initDividers } from "./amazigh.js";
import { animateScope, heroIntro, startTimecode, resetMotion } from "./motion.js";
import { t, L, lang } from "./i18n.js";
import { renderReviews } from "./reviews.js";

const $ = (sel) => document.querySelector(sel);
const insta = profile.social.find((s) => s.id === "instagram");
const { contact } = profile;
const nt = () => `<span class="sr-only">${t("newtab")}</span>`;

/* ── HERO ──────────────────────────────────────────────── */
function renderHero() {
  const letters = (word) => [...word].map((c) => `<span class="ch">${esc(c)}</span>`).join("");
  const [roleA, amp, roleB] = L(profile.role);
  $("#hero").innerHTML = `
  <div class="hero-bg" aria-hidden="true">
    <img class="hero-topo" src="${asset("assets/img/topo.svg")}" alt="" decoding="async">
    <div class="hero-pattern"></div>
    ${glyph("yas", { size: 340, cls: "hero-glyph hg-1", stroke: 0.6 })}
    ${glyph("rhombus", { size: 220, cls: "hero-glyph hg-2", stroke: 0.8 })}
    ${glyph("yaz", { size: 150, cls: "hero-glyph hg-3", stroke: 1 })}
  </div>
  <div class="container hero-wrap">
    <div class="hero-grid">
      <div class="hero-copy">
        <p class="eyebrow"><span class="tz-yaz" aria-hidden="true">ⵣ</span>${esc(L(profile.location))}</p>
        <h1 class="hero-title" aria-label="${esc(lang() === "ar" ? profile.nameAr : profile.name)}">
          <span class="line" dir="ltr" aria-hidden="true">${letters(profile.firstName)}</span>
          <span class="line line-2" dir="ltr" aria-hidden="true">${letters(profile.lastName)}</span>
        </h1>
        ${lang() === "ar" ? `<p class="hero-name-alt" aria-hidden="true">${esc(profile.nameAr)}</p>` : ""}
        <p class="hero-role">
          <span class="role-a">${esc(roleA)}</span> <span class="role-amp">${esc(amp)}</span>${amp === "و" ? "" : " "}<span class="role-b">${esc(roleB)}<span class="role-underline" aria-hidden="true"></span></span>
        </p>
        <p class="hero-lead">${esc(L(profile.positioning))}</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="#work"><span class="btn-label">${t("hero.viewPortfolio")}</span> ${icons.arrow}</a>
          <a class="btn btn-glass" href="#contact"><span class="btn-label">${t("hero.contact")}</span></a>
          <a class="btn btn-ghost" data-cv href="${asset(profile.cv)}">${icons.download}<span class="btn-label">${t("hero.cv")}</span></a>
        </div>
        <a class="text-link hero-insta" href="${esc(insta.url)}" target="_blank" rel="noopener noreferrer">${icons.instagram} ${t("hero.insta")}${nt()}</a>
        <dl class="metrics">
          ${profile.metrics.map((m) => `<div class="metric glass"><dt>${esc(L(m.label))}</dt><dd><bdi>${esc(L(m.value))}</bdi></dd></div>`).join("")}
          <div class="metric glass"><dt>${t("hero.showcased")}</dt><dd>${projects.length}</dd></div>
        </dl>
      </div>
      <div class="hero-visual">
        <figure class="portrait">
          <span class="portrait-ring" aria-hidden="true">${glyph("ring", { size: 120, stroke: 0.5 })}</span>
          <div class="frame-wrap">
            <div class="portrait-frame">
              <div class="portrait-reveal">
                <picture>
                  <source type="image/webp" srcset="${asset("assets/img/portrait-640.webp")} 640w, ${asset("assets/img/portrait-1000.webp")} 1000w" sizes="(max-width: 620px) 340px, 460px">
                  <img src="${asset(profile.portrait)}" alt="${esc(t("hero.portraitAlt"))}" width="1241" height="1268"
                       style="object-position:${profile.portraitPosition}" fetchpriority="high" decoding="async">
                </picture>
                <div class="portrait-fallback" aria-hidden="true"><span>YB</span></div>
              </div>
              <span class="portrait-wipe" aria-hidden="true"></span>
              <span class="frame-tag tag-rec" dir="ltr" aria-hidden="true"><i></i>REC <b data-timecode>00:00:00:00</b></span>
              <span class="frame-tag tag-fps" dir="ltr" aria-hidden="true">25 FPS</span>
            </div>
          </div>
          <span class="portrait-band" aria-hidden="true"></span>
          <figcaption class="portrait-cap">
            ${profile.availability.show ? `<span class="avail"><i aria-hidden="true"></i>${esc(L(profile.availability.text))}</span>` : ""}
          </figcaption>
        </figure>
      </div>
    </div>
  </div>
  <a class="scroll-cue" href="#services" aria-label="${t("scroll.next")}"><span></span></a>`;

  const img = $(".portrait img");
  const markMissing = () => $(".portrait").classList.add("is-missing");
  img.addEventListener("error", markMissing);
  if (img.complete && img.naturalWidth === 0) markMissing();
}

const head = (n, kickerKey, titleKey, extra = "") => `
  <header class="section-head ${extra}">
    <p class="kicker"><span class="kicker-num">${n}</span>${t(kickerKey)}</p>
    <h2 data-split>${t(titleKey)}</h2>
  </header>`;

/* ── ABOUT ─────────────────────────────────────────────── */
function renderAbout() {
  $("#about").innerHTML = `
  <div class="container about-grid">
    <span class="section-glyph" data-parallax="0.4" aria-hidden="true">${glyph("yaz", { size: 180, stroke: 0.7 })}</span>
    ${head("04", "about.kicker", "about.title")}
    <div class="about-body glass reveal">
      <p class="about-text">${esc(L(profile.summary))}</p>
      <ul class="about-facts" role="list">
        <li><span>${t("about.based")}</span>${esc(L(profile.location))}</li>
        <li><span>${t("about.focus")}</span>${t("about.focusText")}</li>
        <li><span>${t("about.fields")}</span>${t("about.fieldsText")}</li>
      </ul>
    </div>
  </div>`;
}

/* ── EXPERIENCE ────────────────────────────────────────── */
function renderExperience() {
  $("#experience").innerHTML = `
  <div class="container">
    ${head("05", "exp.kicker", "exp.title")}
    <ol class="timeline" role="list">
      ${[...experience].reverse().map((x, i) => `
        <li class="timeline-item reveal ${i === 0 ? "is-latest" : ""}">
          <span class="timeline-dot" aria-hidden="true"></span>
          <div class="timeline-card glass">
            <p class="timeline-period">${esc(L(x.period))}</p>
            <h3>${esc(L(x.org))}</h3>
            <p>${esc(L(x.description))}</p>
          </div>
        </li>`).join("")}
    </ol>
  </div>`;
}

/* ── SERVICES — available today ───────────────────────── */
function renderServices() {
  const proofHref = (p) => p === "featured" ? "#featured" : p ? `${ROOT}portfolio/${p}/` : "#work";
  const proofLabel = (p) => p ? t("svc.proof") : t("svc.proofAll");
  $("#services").innerHTML = `
  <div class="textile-band" aria-hidden="true"></div>
  <div class="container">
    <header class="section-head section-head-row">
      <div>
        <p class="kicker"><span class="kicker-num">01</span>${t("svc.kicker")}</p>
        <h2 data-split>${t("svc.title")}</h2>
      </div>
      <div class="svc-head-side">
        <p class="status-pill status-live"><i aria-hidden="true"></i>${t("svc.available")}</p>
        <p class="section-note">${t("svc.note")}</p>
      </div>
    </header>
    <ul class="services-grid" role="list">
      ${services.map((x, i) => `
        <li class="service-card glass reveal">
          <span class="service-num" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
          <span class="service-icon" aria-hidden="true">${icons[x.icon] || ""}</span>
          <h3>${esc(L(x.title))}</h3>
          <p>${esc(L(x.text))}</p>
          <a class="text-link service-proof" href="${proofHref(x.proof)}">${proofLabel(x.proof)} ${icons.arrow}</a>
        </li>`).join("")}
    </ul>
    <div class="svc-cta reveal">
      <p>${t("svc.ctaText")}</p>
      <div class="svc-cta-actions">
        <a class="btn btn-primary" href="#contact"><span class="btn-label">${t("svc.cta")}</span> ${icons.arrow}</a>
        <a class="btn btn-glass" href="${contact.whatsapp}" target="_blank" rel="noopener noreferrer">${icons.whatsapp} <span class="btn-label">${t("contact.whatsapp")}</span>${nt()}</a>
      </div>
    </div>
  </div>`;
}

/* ── HUMAI — future direction (not an available service) ── */
function renderHumai() {
  const items = ["humai.i1", "humai.i2", "humai.i3", "humai.i4"];
  const pillars = ["humai.p1", "humai.p2", "humai.p3", "humai.p4"];
  $("#humai").innerHTML = `
  <div class="container">
    <div class="humai reveal" aria-labelledby="humai-title">
      <div class="humai-grid-bg" aria-hidden="true"></div>
      <div class="humai-top">
        <p class="kicker"><span class="kicker-num">03</span>${t("humai.kicker")}</p>
        <p class="status-pill status-soon"><i aria-hidden="true"></i>${t("humai.status")}</p>
      </div>
      <p class="humai-word" dir="ltr" aria-hidden="true">HUM<span>AI</span></p>
      <h2 id="humai-title" data-split>${t("humai.title")}</h2>
      <p class="humai-lead">${t("humai.lead")}</p>
      <ul class="humai-pillars" role="list">
        ${pillars.map((k) => `<li>${t(k)}</li>`).join(`<li class="plus" aria-hidden="true">+</li>`)}
      </ul>
      <div class="humai-future">
        <p class="humai-sub">${t("humai.futureTitle")}</p>
        <ul class="humai-items" role="list">
          ${items.map((k, i) => `<li><span class="humai-n">${String(i + 1).padStart(2, "0")}</span><span>${t(k)}</span><em>${t("humai.planned")}</em></li>`).join("")}
        </ul>
      </div>
      <p class="humai-note">${icons.alert} ${t("humai.note")} <a class="inline-link" href="#services">${t("humai.noteLink")}</a></p>
    </div>
  </div>`;
}

/* ── WORK: portfolio categories (evidence of the services) ─ */
function renderWork() {
  const ytThumbs = projects.filter((p) => p.platform === "youtube").slice(0, 4).map((p) => resolve(p).thumb);
  $("#work").innerHTML = `
  <div class="container">
    <header class="section-head section-head-row" data-anchor="selected">
      <div>
        <p class="kicker"><span class="kicker-num">02</span>${t("work.kicker")}</p>
        <h2 data-split>${t("work.title")}</h2>
      </div>
      <p class="section-note">${t("work.note", { n: projects.length })}</p>
    </header>
    <ul class="category-grid" role="list">
      ${categories.map((c) => {
        const count = projects.filter((p) => p.category === c.slug).length;
        let preview = "";
        if (c.slug === "youtube") {
          preview = `<div class="cat-preview cat-preview-yt" data-mask>${ytThumbs.map((src) => `<img src="${src}" alt="" loading="lazy" decoding="async" onerror="this.remove()">`).join("")}</div>`;
        } else if (c.slug === "reels") {
          const reels = projects.filter((p) => p.category === "reels").slice(0, 3);
          preview = `<div class="cat-preview cat-preview-reels" data-mask>${reels.map((p, n) => p.thumbnail
            ? `<span class="has-img"><img src="${asset(p.thumbnail)}" alt="" loading="lazy" decoding="async"></span>`
            : `<span><b>${String(n + 1).padStart(2, "0")}</b>${icons.play}</span>`).join("")}</div>`;
        } else {
          preview = `<div class="cat-preview cat-preview-mg" data-mask data-vimeo-preview="${esc(projects.find((p) => p.category === c.slug && !p.featured)?.url || "")}"><span class="mg-shapes" aria-hidden="true">${glyph("yas", { size: 70, stroke: 1.2 })}${glyph("rhombus", { size: 54, stroke: 1.2 })}</span></div>`;
        }
        const plat = c.slug === "reels" ? "instagram" : c.slug === "youtube" ? "youtube" : "vimeo";
        return `
        <li class="reveal">
          <a class="category-card glass" href="${ROOT}portfolio/${c.slug}/">
            ${preview}
            <div class="cat-body">
              <p class="cat-num">${c.number}</p>
              <h3>${esc(L(c.title))}</h3>
              <p class="cat-summary">${esc(L(c.summary))}</p>
              <p class="cat-meta"><span>${t("work.examples", { n: count })}</span><span>${icons[plat]} ${c.platform}</span></p>
              <span class="cat-cta">${t("work.open")} ${icons.arrow}</span>
            </div>
          </a>
        </li>`;
      }).join("")}
    </ul>
  </div>`;

  // Vimeo preview image for the motion graphics card (best-effort).
  const mgPrev = document.querySelector("[data-vimeo-preview]");
  if (mgPrev) {
    const url = mgPrev.dataset.vimeoPreview.split("?")[0];
    vimeoThumb(url).then((src) => {
      if (!src || !mgPrev.isConnected) return;
      const img = new Image();
      img.alt = ""; img.decoding = "async"; img.src = src;
      img.onload = () => { mgPrev.prepend(img); mgPrev.classList.add("has-img"); };
    });
  }
}
const thumbCache = {};
function vimeoThumb(url) {
  thumbCache[url] ??= fetch(`https://vimeo.com/api/oembed.json?width=960&url=${encodeURIComponent(url)}`)
    .then((r) => (r.ok ? r.json() : null)).then((d) => d?.thumbnail_url?.replace(/_\d+x\d+/, "_960x540") || null).catch(() => null);
  return thumbCache[url];
}

/* ── FEATURED PROJECT ──────────────────────────────────── */
function renderFeatured() {
  const featured = projects.find((p) => p.featured);
  $("#featured").innerHTML = `
  <div class="container">
    <div class="featured glass reveal">
      <div class="featured-copy">
        <p class="kicker">${t("feat.kicker")}</p>
        <h2 data-split>${t("feat.title")}</h2>
        <p class="featured-sub">${t("feat.sub")}</p>
        <p>${t("feat.text")}</p>
        <dl class="featured-facts">
          <div><dt>${t("feat.format")}</dt><dd>${t("feat.formatVal")}</dd></div>
          <div><dt>${t("feat.videos")}</dt><dd>3</dd></div>
          <div><dt>${t("feat.timeline")}</dt><dd>${t("feat.timelineVal")}</dd></div>
        </dl>
        <div class="featured-actions">
          <a class="btn btn-glass" href="${esc(featured.url)}" target="_blank" rel="noopener noreferrer"><span class="btn-label">${t("video.watchOn", { platform: "Vimeo" })}</span> ${icons.external}${nt()}</a>
          <a class="text-link" href="${ROOT}portfolio/motion-graphics/">${t("feat.all")} ${icons.arrow}</a>
        </div>
      </div>
      <div class="featured-player" id="featured-player">
        ${videoCard({ ...featured, description: "" }, 0, { large: true })}
      </div>
    </div>
  </div>`;
  initEmbeds($("#featured-player"), [featured]);
}

/* ── REVIEWS + TESTIMONIALS ────────────────────────────── */
function renderTestimonials() {
  $("#testimonials").innerHTML = `
  <div class="zellige-bg" aria-hidden="true"></div>
  <div class="container">
    ${head("06", "rev.kicker", "rev.title")}
    <ul class="testimonial-grid" role="list">
      ${testimonials.map((x) => `
        <li class="reveal">
          <figure class="testimonial glass">
            <span class="quote-mark" aria-hidden="true">${icons.quote}</span>
            <blockquote><p>${esc(L(x.quote))}</p></blockquote>
            <figcaption>${x.author ? esc(x.author) + " · " : t("rev.client") + " · "}<span>${esc(L(x.context))}</span></figcaption>
          </figure>
        </li>`).join("")}
    </ul>
    <div id="reviews-root" class="reviews-root"></div>
  </div>`;
  renderReviews($("#reviews-root"));
}

/* ── SKILLS / EDUCATION / LANGUAGES ────────────────────── */
function renderSkills() {
  const bar = (s) => `
  <li class="skill">
    <div class="skill-row"><span dir="ltr">${esc(s.name)}</span><span class="skill-score" dir="ltr">${s.score}<small>/100</small></span></div>
    <div class="skill-track" role="progressbar" aria-label="${esc(s.name)}" aria-valuenow="${s.score}" aria-valuemin="0" aria-valuemax="100"><span style="--w:${s.score}%"></span></div>
  </li>`;
  $("#skills").innerHTML = `
  <div class="container">
    ${head("07", "skills.kicker", "skills.title")}
    <div class="skills-grid">
      <section class="panel glass reveal" aria-labelledby="h-software">
        <h3 id="h-software">${t("skills.software")}</h3>
        <ul class="skill-list" role="list">${software.map(bar).join("")}</ul>
        <h3 id="h-ai" class="panel-sub">${t("skills.ai")} <small>${t("skills.aiNote")}</small></h3>
        <ul class="skill-list" role="list">${aiTools.map(bar).join("")}</ul>
        <h3 id="h-design" class="panel-sub">${t("skills.design")} <small>${t("skills.designNote")}</small></h3>
        <ul class="design-list" role="list">
          ${design.map((d) => `
          <li class="design-skill">
            <a class="design-link" href="${esc(d.url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(L(d.name))} — ${esc(d.project)} (${esc(d.platform)})${t("newtab")}">
              <span class="design-icon" aria-hidden="true">${icons.behance}</span>
              <span class="design-text"><b><bdi>${esc(d.project)}</bdi></b><small>${t("skills.designCta")}</small></span>
              ${icons.external}${nt()}
            </a>
          </li>`).join("")}
        </ul>
      </section>
      <div class="skills-side">
        <section class="panel glass reveal" aria-labelledby="h-edu">
          <h3 id="h-edu">${t("skills.edu")}</h3>
          <ul class="edu-list" role="list">
            ${profile.education.map((e) => `
              <li><p class="edu-title">${esc(L(e.title))}</p>${L(e.place) ? `<p class="edu-place">${esc(L(e.place))}</p>` : ""}${L(e.period) ? `<span class="edu-period">${esc(L(e.period))}</span>` : ""}</li>`).join("")}
          </ul>
        </section>
        <section class="panel glass reveal" aria-labelledby="h-lang">
          <h3 id="h-lang">${t("skills.langs")}</h3>
          <ul class="lang-list" role="list">
            ${profile.languages.map((l) => `<li><span>${esc(L(l.name))}</span><span class="lang-level">${esc(L(l.level))}</span></li>`).join("")}
          </ul>
          <h3 class="panel-sub">${t("skills.interests")}</h3>
          <ul class="chip-list" role="list">${profile.interests.map((i) => `<li>${esc(L(i))}</li>`).join("")}</ul>
        </section>
      </div>
    </div>
  </div>`;
}

/* ── CONTACT ───────────────────────────────────────────── */
function renderContact() {
  $("#contact").innerHTML = `
  <div class="container">
    <div class="contact glass reveal">
      <img class="contact-topo" src="${asset("assets/img/topo.svg")}" alt="" aria-hidden="true" loading="lazy" decoding="async">
      <div class="contact-copy">
        <p class="kicker"><span class="kicker-num">08</span>${t("contact.kicker")}</p>
        <h2 data-split>${t("contact.title")}</h2>
        <p>${t("contact.text")}</p>
        <div class="contact-actions">
          <a class="btn btn-primary" href="mailto:${contact.email}">${icons.mail} <span class="btn-label">${t("contact.email")}</span></a>
          <a class="btn btn-glass" href="${contact.whatsapp}" target="_blank" rel="noopener noreferrer">${icons.whatsapp} <span class="btn-label">${t("contact.whatsapp")}</span>${nt()}</a>
        </div>
        <ul class="contact-list" role="list">
          <li>${icons.mail}<a href="mailto:${contact.email}" dir="ltr">${contact.email}</a></li>
          <li>${icons.call}<a href="${contact.phoneHref}" dir="ltr">${esc(contact.phoneDisplay)}</a></li>
          <li>${icons.pin}<span>${esc(L(profile.location))}</span></li>
        </ul>
        <ul class="social social-lg" role="list">${profile.social.map((s) => `
          <li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${icons[s.id]}<span>${s.label}</span>${nt()}</a></li>`).join("")}</ul>
      </div>
      <form class="contact-form" id="contact-form" novalidate>
        <p class="form-note" id="form-note">${icons.mail} ${t("form.note")}</p>
        <div class="field"><label for="f-name">${t("form.name")}</label><input id="f-name" name="name" type="text" autocomplete="name" required></div>
        <div class="field"><label for="f-email">${t("form.email")}</label><input id="f-email" name="email" type="email" autocomplete="email" dir="ltr" required></div>
        <div class="field">
          <label for="f-type">${t("form.type")}</label>
          <select id="f-type" name="type">
            <option value="">${t("rf.servicePick")}</option>
            ${services.map((s) => `<option>${esc(L(s.title))}</option>`).join("")}
            <option>${t("rf.other")}</option>
          </select>
        </div>
        <div class="field"><label for="f-msg">${t("form.message")}</label><textarea id="f-msg" name="message" rows="5" required></textarea></div>
        <p class="form-error" id="form-error" role="alert" hidden></p>
        <button class="btn btn-primary btn-block" type="submit" aria-describedby="form-note"><span class="btn-label">${t("form.submit")}</span> ${icons.arrow}</button>
      </form>
    </div>
  </div>`;

  $("#contact-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    const err = $("#form-error");
    const name = f.name.value.trim(), email = f.email.value.trim(), msg = f.message.value.trim(), type = f.type.value;
    const missing = [];
    if (!name) missing.push(f.name);
    if (!/^\S+@\S+\.\S+$/.test(email)) missing.push(f.email);
    if (!msg) missing.push(f.message);
    f.querySelectorAll("[aria-invalid]").forEach((i) => i.removeAttribute("aria-invalid"));
    if (missing.length) {
      missing.forEach((i) => i.setAttribute("aria-invalid", "true"));
      err.textContent = t("form.error");
      err.hidden = false;
      missing[0].focus();
      return;
    }
    err.hidden = true;
    const subject = `${t("form.subject")}${type ? " — " + type : ""} ${t("form.from")} ${name}`;
    const body = `${msg}\n\n—\n${t("form.name")}: ${name}\n${t("form.email")}: ${email}${type ? `\n${t("rf.service")}: ${type}` : ""}`;
    window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
}

/* ── Fit the hero name to the available width ──────────── */
function fitName() {
  const h1 = $(".hero-title");
  if (!h1) return;
  h1.style.removeProperty("--name-size");
  const lines = [...h1.querySelectorAll(".line")];
  const size = parseFloat(getComputedStyle(h1).fontSize);
  // natural width of each line's letters vs. the space it has
  const ratio = Math.min(...lines.map((l) => {
    const w = [...l.querySelectorAll(".ch")].reduce((a, c) => a + c.getBoundingClientRect().width, 0);
    return l.clientWidth / Math.max(1, w);
  }));
  const target = Math.min(size * ratio * 0.985, 200);
  h1.style.setProperty("--name-size", `${target.toFixed(1)}px`);
}
let fitTimer;
window.addEventListener("resize", () => { clearTimeout(fitTimer); fitTimer = setTimeout(fitName, 120); });
document.fonts?.ready.then(fitName);

/* ── Render ────────────────────────────────────────────── */
function render({ instant = false } = {}) {
  if (instant) resetMotion();
  renderHero(); renderServices(); renderWork(); renderFeatured(); renderHumai();
  renderAbout(); renderExperience(); renderTestimonials(); renderSkills(); renderContact();
  fitName();
  initDividers();
  heroIntro($("#hero"), { instant });
  startTimecode($("[data-timecode]"));
  animateScope(document, { instant });
  initScrollSpy();
  initCvButtons();
}

render();
onLangChange(() => render({ instant: true }));
