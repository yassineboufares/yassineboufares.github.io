/**
 * Category pages (/portfolio/<slug>/). One script for every category:
 * videos (YouTube / Vimeo / Instagram / hosted on the site) or Graphic Design projects,
 * which open in the on-site full-screen gallery.
 */
import { projects } from "../../data/projects.js";
import { categories } from "../../data/categories.js";
import { profile } from "../../data/profile.js";
import { design } from "../../data/skills.js";
import { icons } from "./icons.js";
import { videoCard, initEmbeds } from "./embeds.js";
import { ROOT, esc, onLangChange } from "./site.js";
import { initDividers } from "./amazigh.js";
import { animateScope, resetMotion } from "./motion.js";
import { openProject, initProjectRoute } from "./gallery.js";
import { t, L } from "./i18n.js";

const slug = document.body.dataset.category;
const cat = categories.find((c) => c.slug === slug);
const isDesign = slug === "graphic-design";
const items = projects.filter((p) => p.category === slug);
const platformSocial = profile.social.find((s) => s.label === cat.platform);
const main = document.getElementById("category");
const count = (c) => (c.slug === "graphic-design" ? design.length : projects.filter((p) => p.category === c.slug).length);

const gridClass = { vertical: "video-grid-vertical", square: "video-grid-square" }[cat.format] || "video-grid-editorial";

function designGrid() {
  return `
  <ul class="design-grid" role="list">
    ${design.map((d) => `
    <li>
      <button class="design-card glass reveal" type="button" data-project="${esc(d.id)}" aria-haspopup="dialog">
        <span class="design-cover">
          <img src="${ROOT}${esc(d.cover)}" alt="" loading="lazy" decoding="async" width="1400" height="600">
          <span class="design-strip" aria-hidden="true">${d.images.slice(0, 4).map((src) => `<img src="${ROOT}${esc(src)}" alt="" loading="lazy" decoding="async">`).join("")}</span>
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

function videoGrid() {
  if (!items.length) {
    return `<div class="cat-empty glass reveal" role="status"><span class="cat-empty-icon" aria-hidden="true">${icons.play}</span><p>${t("cat.empty")}</p></div>`;
  }
  return `
  <div class="video-grid ${gridClass}" id="video-grid">
    ${items.map((p, n) => videoCard(p, n, { large: cat.format === "landscape" && n === 0 })).join("")}
  </div>`;
}

function lead() {
  if (isDesign) return t("cat.leadDesign", { n: design.reduce((a, d) => a + d.images.length, 0) });
  if (!items.length) return "";
  return cat.platform ? t("cat.lead", { n: items.length, platform: cat.platform }) : t("cat.leadLocal", { n: items.length });
}

function render({ instant = false } = {}) {
  if (instant) resetMotion();
  const title = L(cat.title);
  const i = categories.findIndex((c) => c.slug === slug);
  const next = categories[(i + 1) % categories.length];
  document.title = slug === "motion-graphics" ? `${title} | ${profile.name}, ${L(profile.location)}` : `${title} — ${profile.name}`;

  main.innerHTML = `
  <section class="cat-hero">
    <div class="container">
      <a class="cat-back" href="${ROOT}index.html#work">${icons.arrow}<span>${t("cat.back")}</span></a>
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <ol role="list"><li><a href="${ROOT}index.html">${t("nav.home")}</a></li><li><a href="${ROOT}index.html#work">${t("nav.portfolio")}</a></li><li aria-current="page">${esc(title)}</li></ol>
      </nav>
      <div class="cat-hero-row">
        <div>
          <p class="kicker"><span class="kicker-num">${cat.number}</span>${t("cat.category", { n: cat.number })}</p>
          <h1 class="cat-title" data-split>${esc(title)}</h1>
          <p class="cat-lead reveal">${esc(L(cat.summary))} ${lead()}</p>
        </div>
        ${platformSocial ? `<a class="btn btn-glass reveal" href="${esc(platformSocial.url)}" target="_blank" rel="noopener noreferrer">${icons[platformSocial.id]} <span class="btn-label">${t("cat.more", { platform: cat.platform })}</span><span class="sr-only">${t("newtab")}</span></a>` : ""}
      </div>
      <nav class="cat-tabs glass reveal" aria-label="${t("cat.tabs")}">
        <ul role="list">
          ${categories.map((c) => `<li><a href="${ROOT}portfolio/${c.slug}/" ${c.slug === slug ? 'aria-current="page"' : ""}>
            <span>${c.number}</span>${esc(L(c.title))}<em>${count(c)}</em></a></li>`).join("")}
        </ul>
      </nav>
    </div>
  </section>
  <section class="cat-grid-section" aria-label="${esc(t("cat.examplesLabel", { title }))}">
    <div class="container">
      ${isDesign ? designGrid() : videoGrid()}
      ${cat.platform === "Instagram" ? `<p class="grid-note">${t("cat.instaNote")}</p>` : ""}
    </div>
  </section>
  <section class="cat-next">
    <div class="container">
      <div class="next-wrap glass reveal">
        <div>
          <p class="kicker">${t("cat.nextKicker")}</p>
          <h2 data-split>${t("cat.nextTitle")}</h2>
        </div>
        <div class="next-actions">
          <a class="btn btn-primary" href="${ROOT}index.html#contact"><span class="btn-label">${t("hero.contact")}</span> ${icons.arrow}</a>
          <a class="btn btn-glass" href="${ROOT}portfolio/${next.slug}/"><span class="btn-label">${t("cat.next", { title: L(next.title) })}</span></a>
        </div>
      </div>
    </div>
  </section>`;

  const grid = document.getElementById("video-grid");
  if (grid) initEmbeds(grid, items);
  main.querySelectorAll("[data-project]").forEach((b) => b.addEventListener("click", () => openProject(b.dataset.project, b)));
  initDividers();
  animateScope(document, { instant });
}

render();
if (isDesign) initProjectRoute();
onLangChange(() => render({ instant: true }));
