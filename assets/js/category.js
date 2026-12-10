import { projects } from "../../data/projects.js";
import { categories } from "../../data/categories.js";
import { profile } from "../../data/profile.js";
import { icons } from "./icons.js";
import { videoCard, initEmbeds } from "./embeds.js";
import { ROOT, esc } from "./site.js";
import { glyph, initDividers } from "./amazigh.js";
import { animateScope } from "./motion.js";

const slug = document.body.dataset.category;
const cat = categories.find((c) => c.slug === slug);
const items = projects.filter((p) => p.category === slug);
const platformSocial = profile.social.find((s) => s.label === cat.platform);
const main = document.getElementById("category");

main.innerHTML = `
  <section class="cat-hero">
    <div class="hero-bg cat-bg" aria-hidden="true">
      <div class="hero-pattern"></div>
      ${glyph(slug === "reels" ? "yaz" : slug === "youtube" ? "rhombus" : "yas", { size: 300, cls: "hero-glyph hg-1", stroke: 0.6 })}
    </div>
    <div class="container">
      <nav class="breadcrumb reveal" aria-label="Breadcrumb">
        <ol role="list"><li><a href="${ROOT}index.html">Home</a></li><li><a href="${ROOT}index.html#work">Portfolio</a></li><li aria-current="page">${esc(cat.title)}</li></ol>
      </nav>
      <div class="cat-hero-row">
        <div>
          <p class="kicker reveal">Category ${cat.number}</p>
          <h1 class="cat-title" data-split>${esc(cat.title)}</h1>
          <p class="cat-lead reveal">${esc(cat.summary)} ${items.length} examples — press play to watch here, or open them on ${cat.platform}.</p>
        </div>
        ${platformSocial ? `<a class="btn btn-glass reveal" href="${esc(platformSocial.url)}" target="_blank" rel="noopener noreferrer">${icons[platformSocial.id]} More on ${cat.platform}<span class="sr-only"> (opens in a new tab)</span></a>` : ""}
      </div>
      ${slug === "motion-graphics" ? `
      <ul class="discipline-strip reveal" role="list" aria-label="Motion design disciplines">
        ${["Kinetic Typography", "2D Motion Graphics", "Animated Shapes", "Graphic Transitions", "Visual Storytelling"].map((d, i) =>
          `<li>${glyph(["tee", "yas", "rhombus", "zigzag", "arch"][i], { size: 18, stroke: 2.4 })}${d}</li>`).join("")}
      </ul>` : ""}
      <nav class="cat-tabs glass reveal" aria-label="Portfolio categories">
        <ul role="list">
          ${categories.map((c) => `<li><a href="${ROOT}portfolio/${c.slug}/" ${c.slug === slug ? 'aria-current="page"' : ""}>
            <span>${c.number}</span>${esc(c.title)}<em>${projects.filter((p) => p.category === c.slug).length}</em></a></li>`).join("")}
        </ul>
      </nav>
    </div>
  </section>
  <section class="cat-grid-section" aria-label="${esc(cat.title)} examples">
    <div class="container">
      <div class="video-grid ${cat.format === "vertical" ? "video-grid-vertical" : ""}" id="video-grid">
        ${items.map((p, i) => videoCard(p, i)).join("")}
      </div>
      ${cat.platform === "Instagram" ? `<p class="grid-note">Instagram players load from instagram.com. If one is blocked by your browser, use “View on Instagram”.</p>` : ""}
    </div>
  </section>
  <section class="cat-next">
    <div class="container">
      <div class="tz-divider tz-divider-inner"></div>
      <div class="next-wrap glass reveal">
        <div>
          <p class="kicker">Have a project in mind?</p>
          <h2 data-split>Let’s talk about your video.</h2>
        </div>
        <div class="next-actions">
          <a class="btn btn-primary" href="${ROOT}index.html#contact">Contact Me ${icons.arrow}</a>
          ${(() => { const i = categories.findIndex((c) => c.slug === slug); const n = categories[(i + 1) % categories.length];
            return `<a class="btn btn-glass" href="${ROOT}portfolio/${n.slug}/">Next: ${esc(n.title)}</a>`; })()}
        </div>
      </div>
    </div>
  </section>`;

initEmbeds(document.getElementById("video-grid"), items);
initDividers();
animateScope(document);
