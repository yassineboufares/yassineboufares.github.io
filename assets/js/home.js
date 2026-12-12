import { profile } from "../../data/profile.js";
import { experience } from "../../data/experience.js";
import { services } from "../../data/services.js";
import { software, aiTools, design } from "../../data/skills.js";
import { testimonials } from "../../data/testimonials.js";
import { process, terms } from "../../data/process.js";
import { projects } from "../../data/projects.js";
import { categories } from "../../data/categories.js";
import { faq } from "../../data/faq.js";
import { icons } from "./icons.js";
import { videoCard, initEmbeds } from "./embeds.js";
import { ROOT, asset, esc, initScrollSpy, initCvButtons, onLangChange } from "./site.js";
import { glyph, initDividers } from "./amazigh.js";
import { animateScope, heroIntro, resetMotion, swapIn, hasGsap, reduceMotion } from "./motion.js";
import { t, L, lang } from "./i18n.js";
import { renderReviews } from "./reviews.js";
import { sendContact } from "./api.js";
import { openProject, initProjectRoute } from "./gallery.js";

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
      </div>
      <div class="hero-visual">
        <figure class="portrait portrait-cut">
          <span class="portrait-aura" aria-hidden="true"></span>
          <span class="portrait-disc" aria-hidden="true"></span>
          <span class="portrait-ring" aria-hidden="true">${glyph("ring", { size: 120, stroke: 0.5 })}</span>
          <span class="portrait-tile pt-1" aria-hidden="true"><span class="tz-yaz">ⵣ</span></span>
          <span class="portrait-tile pt-2" aria-hidden="true">${glyph("rhombus", { size: 30, stroke: 2 })}</span>
          <div class="portrait-reveal">
            <picture>
              <source type="image/webp" srcset="${asset("assets/img/portrait-cut-640.webp")} 640w, ${asset("assets/img/portrait-cut-1000.webp")} 1000w" sizes="(max-width: 620px) 360px, 520px">
              <img src="${asset("assets/img/portrait-cut-1000.webp")}" alt="${esc(t("hero.portraitAlt"))}" width="1000" height="1098" fetchpriority="high" decoding="async">
            </picture>
            <div class="portrait-fallback" aria-hidden="true"><span>YB</span></div>
          </div>
          <figcaption class="portrait-cap">
            ${profile.availability.show ? `<span class="avail"><i aria-hidden="true"></i>${esc(L(profile.availability.text))}</span>` : ""}
          </figcaption>
        </figure>
      </div>
    </div>
  </div>
  <a class="scroll-cue" href="#about" aria-label="${t("scroll.next")}"><span></span></a>`;

  const img = $(".portrait img");
  const markMissing = () => $(".portrait").classList.add("is-missing");
  img.addEventListener("error", markMissing);
  if (img.complete && img.naturalWidth === 0) markMissing();
}

const head = (n, kickerKey, titleKey, extra = "") => `
  <header class="section-head ${extra}">
    <p class="kicker">${n ? `<span class="kicker-num">${n}</span>` : ""}${t(kickerKey)}</p>
    <h2 data-split>${t(titleKey)}</h2>
  </header>`;

/* ── 01 ABOUT — who I am ───────────────────────────────── */
function renderAbout() {
  const companies = experience.filter((x) => typeof x.org === "string").length;
  const stats = [
    ...profile.metrics.map((m) => ({ value: L(m.value), label: L(m.label) })),
    { value: String(companies), label: t("about.statCompanies") },
  ];
  $("#about").innerHTML = `
  <div class="container">
    <span class="section-glyph" data-parallax="0.4" aria-hidden="true">${glyph("yaz", { size: 180, stroke: 0.7 })}</span>
    ${head("01", "about.kicker", "about.title")}
    <div class="about-layout">
      <div class="about-body glass reveal">
        <p class="about-text">${esc(L(profile.summary))}</p>
        <ul class="about-facts" role="list">
          <li><span>${t("about.based")}</span>${esc(L(profile.location))}</li>
          <li><span>${t("about.focus")}</span>${t("about.focusText")}</li>
          <li><span>${t("about.fields")}</span>${t("about.fieldsText")}</li>
        </ul>
        <div class="about-actions">
          <a class="btn btn-primary" data-cv href="${asset(profile.cv)}">${icons.download}<span class="btn-label">${t("hero.cv")}</span></a>
          <a class="text-link" href="#experience">${t("exp.link")} ${icons.arrow}</a>
        </div>
      </div>
      <div class="about-side">
        <dl class="about-stats" data-stagger>
          ${stats.map((s) => `<div class="stat-card glass"><dd><bdi>${esc(s.value)}</bdi></dd><dt>${esc(s.label)}</dt></div>`).join("")}
        </dl>
        <div class="about-card glass reveal">
          <span class="about-card-icon" aria-hidden="true">${icons.spark}</span>
          <div>
            <h3>${t("about.selfTitle")}</h3>
            <p>${t("about.selfText")}</p>
          </div>
        </div>
        <div class="about-card glass reveal">
          <span class="about-card-icon" aria-hidden="true">${icons.compass}</span>
          <div>
            <h3>${t("about.pathTitle")}</h3>
            <p>${t("about.pathText")}</p>
          </div>
        </div>
      </div>
    </div>
  </div>`;
}

/* ── EXPERIENCE (part of About) ────────────────────────── */
function renderExperience() {
  $("#experience").innerHTML = `
  <div class="container">
    <header class="section-head section-head-row">
      <div>
        <p class="kicker"><span class="kicker-num">08</span>${t("exp.kicker")}</p>
        <h2 data-split>${t("exp.title")}</h2>
      </div>
      <div class="cv-head-side" data-stagger>
        <p class="section-note">${t("exp.intro")}</p>
        ${profile.availability.show ? `<p class="status-pill status-live"><i aria-hidden="true"></i>${esc(L(profile.availability.text))}</p>` : ""}
        <a class="btn btn-primary" data-cv href="${asset(profile.cv)}">${icons.download}<span class="btn-label">${t("hero.cv")}</span></a>
      </div>
    </header>
    <ol class="timeline" role="list" data-timeline>
      <li class="tl-line" aria-hidden="true"><span class="tl-fill"></span></li>
      ${[...experience].reverse().map((x, i) => `
        <li class="timeline-item ${i === 0 ? "is-latest" : ""}" data-step>
          <span class="timeline-dot" aria-hidden="true"></span>
          <div class="timeline-card glass" data-step-part>
            <p class="timeline-period">${esc(L(x.period))}</p>
            <h3>${esc(L(x.org))}</h3>
            <p>${esc(L(x.description))}</p>
          </div>
        </li>`).join("")}
    </ol>
  </div>`;
}

/* ── TOOLS / EDUCATION / LANGUAGES (part of About) ─────── */
function renderSkills() {
  const bar = (s) => `
  <li class="skill">
    <div class="skill-row"><span dir="ltr">${esc(s.name)}</span><span class="skill-score" dir="ltr">${s.score}<small>/100</small></span></div>
    <div class="skill-track" role="progressbar" aria-label="${esc(s.name)}" aria-valuenow="${s.score}" aria-valuemin="0" aria-valuemax="100"><span style="--w:${s.score}%"></span></div>
  </li>`;
  $("#skills").innerHTML = `
  <div class="container">
    ${head("", "skills.kicker", "skills.title")}
    <div class="skills-grid">
      <section class="panel glass reveal" aria-labelledby="h-software">
        <h3 id="h-software">${t("skills.software")}</h3>
        <ul class="skill-list" role="list">${software.map(bar).join("")}</ul>
        <h3 id="h-ai" class="panel-sub">${t("skills.ai")} <small>${t("skills.aiNote")}</small></h3>
        <ul class="skill-list" role="list">${aiTools.map(bar).join("")}</ul>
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

/* ── 02 SERVICES — what I offer ────────────────────────── */
function renderServices() {
  const proofHref = (p) => p === "featured" ? "#featured" : p ? `${ROOT}portfolio/${p}/` : "#work";
  const proofLabel = (p) => p ? t("svc.proof") : t("svc.proofAll");
  $("#services").innerHTML = `
  <div class="textile-band" aria-hidden="true"></div>
  <div class="container">
    <header class="section-head section-head-row">
      <div>
        <p class="kicker"><span class="kicker-num">02</span>${t("svc.kicker")}</p>
        <h2 data-split>${t("svc.title")}</h2>
      </div>
      <div class="svc-head-side">
        <p class="status-pill status-live"><i aria-hidden="true"></i>${t("svc.available")}</p>
        <p class="section-note">${t("svc.note")}</p>
      </div>
    </header>
    <ul class="services-grid" role="list" data-stagger>
      ${services.map((x, i) => `
        <li class="service-card glass">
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
      <img class="humai-logo" src="${asset("assets/img/humai-logo.webp")}" alt="HUMAI" width="360" height="357" loading="lazy" decoding="async">
      <div class="humai-top">
        <p class="kicker"><span class="kicker-num">04</span>${t("humai.kicker")}</p>
        <p class="status-pill status-soon"><i aria-hidden="true"></i>${t("humai.status")}</p>
      </div>
      <p class="humai-word" dir="ltr" aria-hidden="true" data-letters>${[..."HUM"].map((c) => `<i>${c}</i>`).join("")}<span>${[..."AI"].map((c) => `<i>${c}</i>`).join("")}</span></p>
      <h2 id="humai-title" data-split>${t("humai.title")}</h2>
      <p class="humai-lead">${t("humai.lead")}</p>
      <ul class="humai-pillars" role="list" data-stagger>
        ${pillars.map((k) => `<li>${t(k)}</li>`).join(`<li class="plus" aria-hidden="true">+</li>`)}
      </ul>
      <div class="humai-future">
        <p class="humai-sub">${t("humai.futureTitle")}</p>
        <ul class="humai-items" role="list" data-stagger>
          ${items.map((k, i) => `<li><span class="humai-n">${String(i + 1).padStart(2, "0")}</span><span>${t(k)}</span><em>${t("humai.planned")}</em></li>`).join("")}
        </ul>
      </div>
      <p class="humai-note">${icons.alert} ${t("humai.note")} <a class="inline-link" href="#services">${t("humai.noteLink")}</a></p>
    </div>
  </div>`;
}

/* ── 03 PORTFOLIO — featured project + three disciplines ─ */
const TABS = [
  { id: "reels", key: "work.tabReels", num: "01" },
  { id: "motion", key: "work.tabMotion", num: "02" },
  { id: "youtube", key: "work.tabYoutube", num: "03" },
  { id: "design", key: "work.tabDesign", num: "04" },
];
let activeTab = "reels";
const featured = projects.find((p) => p.featured);
const byCat = (slug) => projects.filter((p) => p.category === slug);
const catTitle = (slug) => L(categories.find((c) => c.slug === slug)?.title || "");

function featuredHTML() {
  return `
  <div class="featured glass reveal" id="featured">
    <div class="featured-copy" data-stagger>
      <p class="kicker kicker-feat">${icons.spark}${t("feat.kicker")}</p>
      <h3 class="featured-title" data-split>${t("feat.title")}</h3>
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
  </div>`;
}

const groupHead = (slug, n) => `
  <div class="work-group-head">
    <h3>${esc(catTitle(slug))}</h3>
    <a class="text-link" href="${ROOT}portfolio/${slug}/">${t("work.viewAll", { n })} ${icons.arrow}</a>
  </div>`;

function panelHTML(id) {
  if (id === "reels") {
    const reels = byCat("reels");
    return `
      <p class="work-panel-intro">${t("work.introReels")}</p>
      <div class="work-group">${groupHead("reels", reels.length)}
        <div class="video-grid video-grid-vertical work-grid-vertical" data-grid="reels">${reels.slice(0, 4).map((p, n) => videoCard(p, n)).join("")}</div>
      </div>`;
  }
  if (id === "youtube") {
    const yt = byCat("youtube");
    return `
      <p class="work-panel-intro">${t("work.introYoutube")}</p>
      <div class="work-group">${groupHead("youtube", yt.length)}
        <div class="video-grid work-grid-landscape" data-grid="youtube">${yt.slice(0, 4).map((p, n) => videoCard(p, n)).join("")}</div>
      </div>`;
  }
  if (id === "motion") {
    const mg = byCat("motion-graphics").filter((p) => !p.featured);
    return `
      <p class="work-panel-intro">${t("work.introMotion")} <a class="inline-link" href="#featured">${t("work.seeFeatured")}</a></p>
      <div class="work-group">${groupHead("motion-graphics", mg.length + 1)}
        <div class="video-grid work-grid-landscape" data-grid="motion-graphics">${mg.map((p, n) => videoCard(p, n)).join("")}</div>
      </div>`;
  }
  return `
    <p class="work-panel-intro">${t("work.introDesign")}</p>
    <ul class="design-grid" role="list">
      ${design.map((d) => `
      <li>
        <button class="design-card glass" type="button" data-project="${esc(d.id)}" aria-haspopup="dialog">
          <span class="design-cover">
            <img src="${asset(d.cover)}" alt="" loading="lazy" decoding="async" width="1400" height="600">
            <span class="design-strip" aria-hidden="true">${d.images.slice(0, 4).map((src) => `<img src="${asset(src)}" alt="" loading="lazy" decoding="async">`).join("")}</span>
          </span>
          <span class="design-body">
            <span class="design-meta">${esc(L(d.category))} · ${esc(d.year)}</span>
            <span class="design-title">${esc(d.project)}</span>
            <span class="design-count">${t("work.designCount", { n: d.images.length })}</span>
            <span class="design-cta">${t("work.openProject")} ${icons.arrow}</span>
          </span>
        </button>
      </li>`).join("")}
    </ul>`;
}

function renderWork() {
  $("#work").innerHTML = `
  <div class="container">
    <header class="section-head section-head-row" data-anchor="selected">
      <div>
        <p class="kicker"><span class="kicker-num">03</span>${t("work.kicker")}</p>
        <h2 data-split>${t("work.title")}</h2>
      </div>
      <p class="section-note">${t("work.note", { n: projects.length + design.reduce((a, d) => a + d.images.length, 0) })}</p>
    </header>
    <div class="work-tabs reveal">
      <div class="work-tablist glass" role="tablist" aria-label="${t("work.tabsLabel")}">
        ${TABS.map((x) => `
          <button class="work-tab" type="button" role="tab" id="tab-${x.id}" aria-controls="panel-${x.id}" aria-selected="${x.id === activeTab}" tabindex="${x.id === activeTab ? 0 : -1}" data-tab="${x.id}">
            <span class="work-tab-num" aria-hidden="true">${x.num}</span>${t(x.key)}
          </button>`).join("")}
        <span class="work-tab-ink" aria-hidden="true"></span>
      </div>
    </div>
    ${TABS.map((x) => `<div class="work-panel" role="tabpanel" id="panel-${x.id}" aria-labelledby="tab-${x.id}" tabindex="0" ${x.id === activeTab ? "" : "hidden"}></div>`).join("")}
    ${featuredHTML()}
  </div>`;

  initEmbeds($("#featured-player"), [featured]);
  showTab(activeTab, { first: true });

  const list = $(".work-tablist");
  list.addEventListener("click", (e) => { const b = e.target.closest("[data-tab]"); if (b) showTab(b.dataset.tab, { focus: false }); });
  list.addEventListener("keydown", (e) => {
    const ids = TABS.map((x) => x.id);
    let i = ids.indexOf(activeTab);
    const rtl = document.documentElement.dir === "rtl";
    if (e.key === (rtl ? "ArrowLeft" : "ArrowRight")) i = (i + 1) % ids.length;
    else if (e.key === (rtl ? "ArrowRight" : "ArrowLeft")) i = (i - 1 + ids.length) % ids.length;
    else if (e.key === "Home") i = 0;
    else if (e.key === "End") i = ids.length - 1;
    else return;
    e.preventDefault();
    showTab(ids[i], { focus: true });
  });
}
window.addEventListener("resize", () => placeInk(), { passive: true });

/** Switch category: fill the panel on first view, move the ink, animate the cards in. */
function showTab(id, { focus = false, first = false } = {}) {
  activeTab = id;
  document.querySelectorAll(".work-tab").forEach((b) => {
    const on = b.dataset.tab === id;
    b.setAttribute("aria-selected", String(on));
    b.tabIndex = on ? 0 : -1;
    if (on && focus) b.focus();
  });
  document.querySelectorAll(".work-panel").forEach((p) => {
    const on = p.id === `panel-${id}`;
    if (on && !p.dataset.filled) {
      p.innerHTML = panelHTML(id);
      p.dataset.filled = "1";
      p.querySelectorAll("[data-grid]").forEach((g) => initEmbeds(g, byCat(g.dataset.grid).filter((x) => g.dataset.grid !== "motion-graphics" || !x.featured)));
      p.querySelectorAll("[data-project]").forEach((b) => b.addEventListener("click", () => openProject(b.dataset.project, b)));
    }
    p.hidden = !on;
    if (on && !first) swapIn(p.querySelectorAll(".work-panel-intro, .work-group-head, .video-card, .design-card"));
  });
  placeInk();
}

function placeInk() {
  const ink = $(".work-tab-ink"), on = $(".work-tab[aria-selected='true']");
  if (!ink || !on) return;
  const list = ink.parentElement.getBoundingClientRect(), r = on.getBoundingClientRect();
  ink.style.width = `${r.width}px`;
  ink.style.height = `${r.height}px`;
  ink.style.top = "0"; ink.style.bottom = "auto";
  // follows the tab in both directions, so it also works when tabs wrap onto two rows (phones)
  ink.style.transform = `translate(${r.left - list.left - ink.parentElement.clientLeft}px, ${r.top - list.top - ink.parentElement.clientTop}px)`;
}

/* ── 03 CREATIVE PROCESS — seven steps + project terms ─── */
function renderProcess() {
  const pad = (i) => String(i + 1).padStart(2, "0");
  $("#process").innerHTML = `
  <div class="container">
    <header class="section-head section-head-row">
      <div>
        <p class="kicker"><span class="kicker-num">05</span>${t("proc.kicker")}</p>
        <h2 data-split>${t("proc.title")}</h2>
      </div>
      <p class="section-note">${t("proc.note")}</p>
    </header>
    <div class="process" data-timeline>
      <span class="tl-line" aria-hidden="true"><span class="tl-fill"></span></span>
      <ol class="process-list" role="list">
        ${process.map((s, i) => `
        <li class="process-step" data-step>
          <span class="process-node" aria-hidden="true">
            <span class="process-num">${pad(i)}</span>
            <span class="process-icon">${icons[s.icon] || ""}</span>
          </span>
          <article class="process-card glass" data-step-part>
            <p class="process-label">${t("proc.step")} ${pad(i)}</p>
            <h3>${esc(L(s.title))}</h3>
            <p>${esc(L(s.text))}</p>
            ${s.points ? `<ul class="process-points" role="list">${L(s.points).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
          </article>
        </li>`).join("")}
      </ol>
    </div>
    <details class="terms glass reveal" id="terms">
      <summary>
        <span class="terms-icon" aria-hidden="true">${icons.shield}</span>
        <span class="terms-head"><b>${t("proc.terms")}</b><small>${t("proc.termsHint")}</small></span>
        <span class="terms-chev" aria-hidden="true">${icons.chevron}</span>
      </summary>
      <div class="terms-body">
        ${terms.map((x) => `
        <section class="term" aria-labelledby="term-${x.id}">
          <h3 id="term-${x.id}">${esc(L(x.title))}</h3>
          ${L(x.body).map((p, i) => `<p>${esc(p)}</p>${i === 0 && x.list ? `<ul class="term-list" role="list">${L(x.list).map((li) => `<li>${esc(li)}</li>`).join("")}</ul>` : ""}`).join("")}
        </section>`).join("")}
      </div>
    </details>
    <div class="process-cta reveal">
      <p>${t("proc.cta")}</p>
      <a class="btn btn-primary" href="#contact"><span class="btn-label">${t("svc.cta")}</span> ${icons.arrow}</a>
    </div>
  </div>`;

  // Opening the terms: the items cascade in
  const det = $("#terms");
  det.addEventListener("toggle", () => {
    if (!det.open || !hasGsap) return;
    window.gsap.fromTo(det.querySelectorAll(".term"), { opacity: 0, y: reduceMotion ? 8 : 24 },
      { opacity: 1, y: 0, duration: reduceMotion ? 0.5 : 0.8, stagger: 0.07, ease: "expo.out", clearProps: "transform,opacity" });
  });
}

/* ── 04 TESTIMONIALS + public reviews ──────────────────── */
function renderTestimonials() {
  $("#testimonials").innerHTML = `
  <div class="zellige-bg" aria-hidden="true"></div>
  <div class="container">
    <header class="section-head section-head-row">
      <div>
        <p class="kicker"><span class="kicker-num">06</span>${t("rev.kicker")}</p>
        <h2 data-split>${t("rev.title")}</h2>
      </div>
      <div class="t-nav" aria-label="${t("rev.navLabel")}" role="group">
        <button class="t-arrow" type="button" data-dir="-1" aria-label="${t("rev.prev")}">${icons.arrow}</button>
        <button class="t-arrow" type="button" data-dir="1" aria-label="${t("rev.next")}">${icons.arrow}</button>
      </div>
    </header>
    <div id="reviews-root" class="reviews-root"></div>
  </div>`;
  renderReviews($("#reviews-root"), { testimonials, nav: $("#testimonials .t-nav") });
}

/* ── FAQ — glass accordion (before the footer) ─────────── */
function renderFaq() {
  const rich = (x) => esc(x).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
  const pad = (i) => String(i + 1).padStart(2, "0");
  $("#faq").innerHTML = `
  <div class="container">
    <header class="section-head">
      <p class="kicker"><span class="kicker-num">09</span>${t("faq.kicker")}</p>
      <h2 data-split>${t("faq.title")}</h2>
      <p class="faq-lead">${t("faq.lead")}</p>
    </header>
    <div class="faq-list">
      ${faq.map((f, i) => `
      <div class="faq-item glass reveal">
        <h3 class="faq-q">
          <button type="button" id="faq-q-${i}" aria-expanded="false" aria-controls="faq-a-${i}">
            <span class="faq-num" dir="ltr">${pad(i)}</span>
            <span class="faq-text">${esc(L(f.q))}</span>
            <span class="faq-icon" aria-hidden="true"></span>
          </button>
        </h3>
        <div class="faq-a" id="faq-a-${i}" role="region" aria-labelledby="faq-q-${i}" hidden>
          <div class="faq-a-inner">
            ${L(f.a).map((b) => Array.isArray(b) ? `<ul role="list">${b.map((li) => `<li>${rich(li)}</li>`).join("")}</ul>` : `<p>${rich(b)}</p>`).join("")}
          </div>
        </div>
      </div>`).join("")}
    </div>
  </div>`;

  // Height animates through grid-template-rows (0fr → 1fr); `hidden` is removed first so it can transition.
  $("#faq").querySelectorAll(".faq-q button").forEach((btn) => {
    const item = btn.closest(".faq-item");
    const panel = document.getElementById(btn.getAttribute("aria-controls"));
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      if (open) {
        panel.hidden = false;
        requestAnimationFrame(() => requestAnimationFrame(() => item.classList.add("is-open")));
      } else {
        item.classList.remove("is-open");
        const done = () => { if (btn.getAttribute("aria-expanded") === "false") panel.hidden = true; };
        if (reduceMotion) done(); else panel.addEventListener("transitionend", done, { once: true });
      }
    });
  });
}

/* ── 05 CONTACT ────────────────────────────────────────── */
function renderContact() {
  $("#contact").innerHTML = `
  <div class="container">
    <div class="contact glass reveal">
      <img class="contact-topo" src="${asset("assets/img/topo.svg")}" alt="" aria-hidden="true" loading="lazy" decoding="async">
      <div class="contact-copy" data-stagger>
        <p class="kicker"><span class="kicker-num">07</span>${t("contact.kicker")}</p>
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
        <div class="hp-field" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden"><label for="f-website">Website</label><input id="f-website" name="website" type="text" tabindex="-1" autocomplete="off"></div>
        <p class="form-error" id="form-error" role="alert" hidden></p>
        <p class="rev-success" id="form-success" role="status" tabindex="-1" hidden>${icons.alert} <span>${t("form.success")}</span></p>
        <button class="btn btn-primary btn-block" type="submit" aria-describedby="form-note"><span class="btn-label">${t("form.submit")}</span> ${icons.arrow}</button>
      </form>
    </div>
  </div>`;

  // The project-enquiry form sends the message from the page (Supabase anti-spam gate + Web3Forms email).
  const startedAt = Date.now();
  let sending = false;
  $("#contact-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (sending) return;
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
    const ok = $("#form-success");
    ok.hidden = true;
    const fail = (key) => { err.textContent = t(key); err.hidden = false; };
    if (Date.now() - startedAt < 3000) return fail("rf.errFast");
    if (/(https?:\/\/|www\.)/i.test(name)) return fail("rf.errLinks");

    const btn = f.querySelector('button[type="submit"]');
    const label = btn.querySelector(".btn-label");
    sending = true;
    btn.disabled = true;
    btn.setAttribute("aria-busy", "true");
    label.textContent = t("form.sending");
    try {
      await sendContact({ name, email, service: type, body: msg, lang: lang(), hp: f.website.value, form_ms: Date.now() - startedAt });
      f.reset();
      ok.hidden = false;
      ok.focus();
    } catch (ex) {
      // keep everything the visitor typed so they can retry
      const m = `${ex?.body?.message || ""} ${ex?.body?.code || ""}`;
      if (/rate_limited|busy/.test(m)) fail("rf.errRate");
      else if (/duplicate/.test(m)) fail("form.errDuplicate");
      else if (/too_fast/.test(m)) fail("rf.errFast");
      else if (/links_not_allowed/.test(m)) fail("rf.errLinks");
      else fail("form.errSend");
    } finally {
      sending = false;
      btn.disabled = false;
      btn.removeAttribute("aria-busy");
      label.textContent = t("form.submit");
    }
  });
}

/* ── Fit the hero name to the available width ──────────── */
function fitName() {
  const h1 = $(".hero-title");
  if (!h1) return;
  h1.style.removeProperty("--name-size");
  const lines = [...h1.querySelectorAll(".line")];
  const size = parseFloat(getComputedStyle(h1).fontSize);
  const ratio = Math.min(...lines.map((l) => {
    const w = [...l.querySelectorAll(".ch")].reduce((a, c) => a + c.getBoundingClientRect().width, 0);
    return l.clientWidth / Math.max(1, w);
  }));
  const target = Math.min(size * ratio * 0.985, 200);
  h1.style.setProperty("--name-size", `${target.toFixed(1)}px`);
}
let fitTimer;
window.addEventListener("resize", () => { clearTimeout(fitTimer); fitTimer = setTimeout(fitName, 120); });
document.fonts?.ready.then(() => { fitName(); placeInk(); });

/* ── Render ────────────────────────────────────────────── */
function render({ instant = false } = {}) {
  if (instant) resetMotion();
  // Who I am → offer → work → future project → process → proof → contact; full CV last.
  renderHero(); renderAbout(); renderServices(); renderWork(); renderHumai(); renderProcess();
  renderTestimonials(); renderContact(); renderExperience(); renderSkills(); renderFaq();
  fitName();
  initDividers();
  heroIntro($("#hero"), { instant });
  animateScope(document, { instant });
  initScrollSpy();
  initCvButtons();
}

render();
initProjectRoute();
onLangChange(() => render({ instant: true }));
