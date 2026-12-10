import { projects } from "../../data/projects.js";
import { categories } from "../../data/categories.js";
import { profile } from "../../data/profile.js";
import { icons } from "./icons.js";
import { videoCard, initEmbeds } from "./embeds.js";
import { ROOT, esc, initReveal } from "./site.js";

const slug = document.body.dataset.category;
const cat = categories.find((c) => c.slug === slug);
const items = projects.filter((p) => p.category === slug);
const platformSocial = profile.social.find((s) => s.label === cat.platform);
const main = document.getElementById("category");

main.innerHTML = `
  <section class="cat-hero">
    <div class="container">
      <nav class="breadcrumb reveal" aria-label="Breadcrumb">
        <ol role="list"><li><a href="${ROOT}index.html">Home</a></li><li><a href="${ROOT}index.html#work">Portfolio</a></li><li aria-current="page">${esc(cat.title)}</li></ol>
      </nav>
      <div class="cat-hero-row">
        <div>
          <p class="kicker reveal">Category ${cat.number}</p>
          <h1 class="cat-title reveal">${esc(cat.title)}</h1>
          <p class="cat-lead reveal">${esc(cat.summary)} ${items.length} examples — press play to watch here, or open them on ${cat.platform}.</p>
        </div>
        ${platformSocial ? `<a class="btn btn-glass reveal" href="${esc(platformSocial.url)}" target="_blank" rel="noopener noreferrer">${icons[platformSocial.id]} More on ${cat.platform}<span class="sr-only"> (opens in a new tab)</span></a>` : ""}
      </div>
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
      <div class="next-wrap glass reveal">
        <div>
          <p class="kicker">Have a project in mind?</p>
          <h2>Let’s talk about your video.</h2>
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
initReveal();
