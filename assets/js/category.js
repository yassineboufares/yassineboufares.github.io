import { projects } from "../../data/projects.js";
import { categories } from "../../data/categories.js";
import { profile } from "../../data/profile.js";
import { icons } from "./icons.js";
import { videoCard, initEmbeds } from "./embeds.js";
import { ROOT, esc, onLangChange } from "./site.js";
import { glyph, initDividers } from "./amazigh.js";
import { animateScope, resetMotion } from "./motion.js";
import { t, L } from "./i18n.js";

const slug = document.body.dataset.category;
const cat = categories.find((c) => c.slug === slug);
const items = projects.filter((p) => p.category === slug);
const platformSocial = profile.social.find((s) => s.label === cat.platform);
const main = document.getElementById("category");
const DISCIPLINES = [["kinetic", "tee"], ["mg", "yas"], ["shapes", "rhombus"], ["trans", "zigzag"], ["story", "arch"]];

function render({ instant = false } = {}) {
  if (instant) resetMotion();
  const title = L(cat.title);
  const i = categories.findIndex((c) => c.slug === slug);
  const next = categories[(i + 1) % categories.length];
  document.title = `${title} — ${profile.name}`;

  main.innerHTML = `
  <section class="cat-hero">
    <div class="hero-bg cat-bg" aria-hidden="true">
      <img class="hero-topo" src="${ROOT}assets/img/topo.svg" alt="" decoding="async">
      <div class="hero-pattern"></div>
      ${glyph(slug === "reels" ? "yaz" : slug === "youtube" ? "rhombus" : "yas", { size: 300, cls: "hero-glyph hg-1", stroke: 0.6 })}
    </div>
    <div class="container">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <ol role="list"><li><a href="${ROOT}index.html">${t("nav.home")}</a></li><li><a href="${ROOT}index.html#work">${t("nav.portfolio")}</a></li><li aria-current="page">${esc(title)}</li></ol>
      </nav>
      <div class="cat-hero-row">
        <div>
          <p class="kicker"><span class="kicker-num">${cat.number}</span>${t("cat.category", { n: cat.number })}</p>
          <h1 class="cat-title" data-split>${esc(title)}</h1>
          <p class="cat-lead reveal">${esc(L(cat.summary))} ${t("cat.lead", { n: items.length, platform: cat.platform })}</p>
        </div>
        ${platformSocial ? `<a class="btn btn-glass reveal" href="${esc(platformSocial.url)}" target="_blank" rel="noopener noreferrer">${icons[platformSocial.id]} <span class="btn-label">${t("cat.more", { platform: cat.platform })}</span><span class="sr-only">${t("newtab")}</span></a>` : ""}
      </div>
      ${slug === "motion-graphics" ? `
      <ul class="discipline-strip reveal" role="list" aria-label="${t("cat.disciplines")}">
        ${DISCIPLINES.map(([k, g]) => `<li>${glyph(g, { size: 18, stroke: 2.4 })}${t("craft." + k)}</li>`).join("")}
      </ul>` : ""}
      <nav class="cat-tabs glass reveal" aria-label="${t("cat.tabs")}">
        <ul role="list">
          ${categories.map((c) => `<li><a href="${ROOT}portfolio/${c.slug}/" ${c.slug === slug ? 'aria-current="page"' : ""}>
            <span>${c.number}</span>${esc(L(c.title))}<em>${projects.filter((p) => p.category === c.slug).length}</em></a></li>`).join("")}
        </ul>
      </nav>
    </div>
  </section>
  <section class="cat-grid-section" aria-label="${esc(t("cat.examplesLabel", { title }))}">
    <div class="container">
      <div class="video-grid ${cat.format === "vertical" ? "video-grid-vertical" : "video-grid-editorial"}" id="video-grid">
        ${items.map((p, n) => videoCard(p, n, { large: cat.format !== "vertical" && n === 0 })).join("")}
      </div>
      ${cat.platform === "Instagram" ? `<p class="grid-note">${t("cat.instaNote")}</p>` : ""}
    </div>
  </section>
  <section class="cat-next">
    <div class="container">
      <div class="tz-divider tz-divider-inner"></div>
      <div class="next-wrap glass reveal">
        <img class="contact-topo" src="${ROOT}assets/img/topo.svg" alt="" aria-hidden="true" loading="lazy">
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

  initEmbeds(document.getElementById("video-grid"), items);
  initDividers();
  animateScope(document, { instant });
}

render();
onLangChange(() => render({ instant: true }));
