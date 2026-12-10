import { profile } from "../../data/profile.js";
import { experience } from "../../data/experience.js";
import { services } from "../../data/services.js";
import { software, aiTools } from "../../data/skills.js";
import { testimonials } from "../../data/testimonials.js";
import { projects } from "../../data/projects.js";
import { categories } from "../../data/categories.js";
import { icons } from "./icons.js";
import { videoCard, initEmbeds, resolve } from "./embeds.js";
import { ROOT, asset, esc, initScrollSpy, initCvButtons } from "./site.js";
import { glyph, initDividers } from "./amazigh.js";
import { animateScope, heroIntro, startTimecode } from "./motion.js";

const $ = (sel) => document.querySelector(sel);
const insta = profile.social.find((s) => s.id === "instagram");
const { contact } = profile;

/* ── HERO ──────────────────────────────────────────────── */
const letters = (word) => [...word].map((c) => `<span class="ch">${esc(c)}</span>`).join("");
const [roleA, roleB] = profile.title.split(" & ");
$("#hero").innerHTML = `
  <div class="hero-bg" aria-hidden="true">
    <div class="hero-pattern"></div>
    ${glyph("yas", { size: 340, cls: "hero-glyph hg-1", stroke: 0.6 })}
    ${glyph("rhombus", { size: 220, cls: "hero-glyph hg-2", stroke: 0.8 })}
    ${glyph("yaz", { size: 150, cls: "hero-glyph hg-3", stroke: 1 })}
  </div>
  <div class="container hero-grid">
    <div class="hero-copy">
      <p class="eyebrow"><span class="tz-yaz" aria-hidden="true">ⵣ</span>${esc(profile.location)}</p>
      <h1 class="hero-title" aria-label="${esc(profile.name)}">
        <span class="line" aria-hidden="true">${letters(profile.firstName)}</span>
        <span class="line line-2" aria-hidden="true">${letters(profile.lastName)}</span>
      </h1>
      <p class="hero-role" data-role>
        <span class="role-a">${esc(roleA)}</span> <span class="role-amp">&amp;</span>
        <span class="role-b">${esc(roleB || "")}<span class="role-underline" aria-hidden="true"></span></span>
      </p>
      <p class="hero-lead">${esc(profile.positioning)}</p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="#work"><span class="btn-label">View Portfolio</span> ${icons.arrow}</a>
        <a class="btn btn-glass" href="#contact"><span class="btn-label">Contact Me</span></a>
        <a class="btn btn-ghost" data-cv href="${asset(profile.cv)}">${icons.download}<span class="btn-label">Download CV</span></a>
      </div>
      <a class="text-link hero-insta" href="${esc(insta.url)}" target="_blank" rel="noopener noreferrer">${icons.instagram} View Instagram Portfolio<span class="sr-only"> (opens in a new tab)</span></a>
      <dl class="metrics">
        ${profile.metrics.map((m) => `<div class="metric glass"><dt>${esc(m.label)}</dt><dd>${esc(m.value)}</dd></div>`).join("")}
        <div class="metric glass"><dt>Showcased examples</dt><dd>${projects.length}</dd></div>
      </dl>
    </div>
    <div class="hero-visual">
      <figure class="portrait">
        <span class="portrait-ring" aria-hidden="true">${glyph("ring", { size: 120, stroke: 0.5 })}</span>
        <div class="frame-wrap">
        <div class="portrait-frame">
          <div class="portrait-reveal">
          <picture>
            <source type="image/webp" srcset="${asset("assets/img/portrait-640.webp")} 640w, ${asset("assets/img/portrait-1000.webp")} 1000w" sizes="(max-width: 620px) 340px, 440px">
            <img src="${asset(profile.portrait)}" alt="${esc(profile.portraitAlt)}" width="1241" height="1268"
                 style="object-position:${profile.portraitPosition}" fetchpriority="high" decoding="async">
          </picture>
          <div class="portrait-fallback" aria-hidden="true"><span>YB</span></div>
          </div>
          <span class="portrait-wipe" aria-hidden="true"></span>
          <span class="frame-tag tag-rec" aria-hidden="true"><i></i>REC <b data-timecode>00:00:00:00</b></span>
          <span class="frame-tag tag-fps" aria-hidden="true">25 FPS</span>
        </div>
        </div>
        <span class="portrait-band" aria-hidden="true"></span>
        <figcaption class="portrait-cap">
          ${profile.availability.show ? `<span class="avail"><i aria-hidden="true"></i>${esc(profile.availability.text)}</span>` : ""}
        </figcaption>
      </figure>
    </div>
  </div>
  <a class="scroll-cue" href="#about" aria-label="Scroll to About"><span></span></a>`;

const portraitImg = $(".portrait img");
const markMissing = () => $(".portrait").classList.add("is-missing");
portraitImg.addEventListener("error", markMissing);
if (portraitImg.complete && portraitImg.naturalWidth === 0) markMissing();

/* ── ABOUT ─────────────────────────────────────────────── */
$("#about").innerHTML = `
  <div class="container about-grid">
    <span class="section-glyph" data-parallax="0.4" aria-hidden="true">${glyph("yaz", { size: 180, stroke: 0.7 })}</span>
    <header class="section-head">
      <p class="kicker">About</p>
      <h2 data-split>Visual storytelling,<br>built with care.</h2>
    </header>
    <div class="about-body glass reveal">
      <p class="about-text">${esc(profile.summary)}</p>
      <ul class="about-facts" role="list">
        <li><span>Based in</span>${esc(profile.location)}</li>
        <li><span>Focus</span>Personal-brand content in the medical field</li>
        <li><span>Fields</span>Advertising · Education · Media</li>
      </ul>
    </div>
  </div>`;

/* ── EXPERIENCE ────────────────────────────────────────── */
$("#experience").innerHTML = `
  <div class="container">
    <header class="section-head">
      <p class="kicker">Experience</p>
      <h2 data-split>Professional timeline</h2>
    </header>
    <ol class="timeline" role="list">
      ${[...experience].reverse().map((x, i) => `
        <li class="timeline-item reveal ${i === 0 ? "is-latest" : ""}">
          <span class="timeline-dot" aria-hidden="true"></span>
          <div class="timeline-card glass">
            <p class="timeline-period">${esc(x.period)}</p>
            <h3>${esc(x.org)}</h3>
            <p>${esc(x.description)}</p>
          </div>
        </li>`).join("")}
    </ol>
  </div>`;

/* ── SERVICES ──────────────────────────────────────────── */
$("#services").innerHTML = `
  <div class="container">
    <header class="section-head">
      <p class="kicker">Services</p>
      <h2 data-split>What I can make for you</h2>
    </header>
    <ul class="services-grid" role="list">
      ${services.map((s, i) => `
        <li class="service-card glass reveal" style="--d:${i * 60}ms">
          <span class="service-icon" aria-hidden="true">${icons[s.icon] || ""}</span>
          <h3>${esc(s.title)}</h3>
          <p>${esc(s.text)}</p>
        </li>`).join("")}
    </ul>
  </div>`;

/* ── WORK (category entry points) ─────────────────────── */
const ytThumbs = projects.filter((p) => p.platform === "youtube").slice(0, 4).map((p) => resolve(p).thumb);
$("#work").innerHTML = `
  <div class="container">
    <div class="craft">
      <header class="craft-head">
        <p class="kicker">Motion craft</p>
        <h2 data-split>The techniques behind the work</h2>
        <p class="section-note">Each tile is animated live in your browser — the same language I use in client videos. See it in action in my <a class="inline-link" href="${ROOT}portfolio/motion-graphics/">2D motion graphics</a>.</p>
      </header>
      <ul class="craft-grid" role="list">
        ${craftTiles()}
      </ul>
    </div>
    <div class="tz-divider tz-divider-inner"></div>
    <header class="section-head section-head-row">
      <div>
        <p class="kicker">Portfolio</p>
        <h2 data-split>Selected work</h2>
      </div>
      <p class="section-note">${projects.length} examples across three disciplines. Open a category to watch them here on the site.</p>
    </header>
    <ul class="category-grid" role="list">
      ${categories.map((c) => {
        const count = projects.filter((p) => p.category === c.slug).length;
        let preview = "";
        if (c.slug === "youtube") {
          preview = `<div class="cat-preview cat-preview-yt" data-mask>${ytThumbs.map((t) => `<img src="${t}" alt="" loading="lazy" decoding="async" onerror="this.remove()">`).join("")}</div>`;
        } else if (c.slug === "reels") {
          const reels = projects.filter((p) => p.category === "reels").slice(0, 3);
          preview = `<div class="cat-preview cat-preview-reels" data-mask>${reels.map((p, n) => p.thumbnail
            ? `<span class="has-img"><img src="${asset(p.thumbnail)}" alt="" loading="lazy" decoding="async"></span>`
            : `<span><b>${String(n + 1).padStart(2, "0")}</b>${icons.play}</span>`).join("")}</div>`;
        } else {
          preview = `<div class="cat-preview cat-preview-mg" data-mask data-vimeo-preview="${esc(projects.find((p) => p.category === c.slug && !p.featured)?.url || "")}"><span class="mg-shapes" aria-hidden="true">${glyph("yas", { size: 70, stroke: 1.2 })}${glyph("rhombus", { size: 54, stroke: 1.2 })}</span></div>`;
        }
        return `
        <li class="reveal">
          <a class="category-card glass" href="${ROOT}portfolio/${c.slug}/">
            ${preview}
            <div class="cat-body">
              <p class="cat-num">${c.number}</p>
              <h3>${esc(c.title)}</h3>
              <p class="cat-summary">${esc(c.summary)}</p>
              <p class="cat-meta"><span>${count} examples</span><span>${icons[c.slug === "reels" ? "instagram" : c.slug === "youtube" ? "youtube" : "vimeo"]} ${c.platform}</span></p>
              <span class="cat-cta">Open category ${icons.arrow}</span>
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
  fetch(`https://vimeo.com/api/oembed.json?width=960&url=${encodeURIComponent(url)}`)
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      if (!d?.thumbnail_url) return;
      const img = new Image();
      img.alt = ""; img.decoding = "async";
      img.src = d.thumbnail_url.replace(/_\d+x\d+/, "_960x540");
      img.onload = () => { mgPrev.prepend(img); mgPrev.classList.add("has-img"); };
    })
    .catch(() => {});
}

/* ── FEATURED PROJECT ──────────────────────────────────── */
const featured = projects.find((p) => p.featured);
$("#featured").innerHTML = `
  <div class="container">
    <div class="featured glass reveal">
      <div class="featured-copy">
        <p class="kicker">Featured project</p>
        <h2 data-split>Ministry of Health</h2>
        <p class="featured-sub">2D Motion Graphics</p>
        <p>Three explanatory 2D motion graphics videos produced over two months.</p>
        <dl class="featured-facts">
          <div><dt>Format</dt><dd>2D explanatory animation</dd></div>
          <div><dt>Videos</dt><dd>3</dd></div>
          <div><dt>Timeline</dt><dd>2 months</dd></div>
        </dl>
        <div class="featured-actions">
          <a class="btn btn-glass" href="${esc(featured.url)}" target="_blank" rel="noopener noreferrer">Watch on Vimeo ${icons.external}<span class="sr-only"> (opens in a new tab)</span></a>
          <a class="text-link" href="${ROOT}portfolio/motion-graphics/">All motion graphics ${icons.arrow}</a>
        </div>
      </div>
      <div class="featured-player" id="featured-player">
        ${videoCard({ ...featured, title: "Ministry of Health — 2D Motion Graphics", description: "" }, 0, { large: true })}
      </div>
    </div>
  </div>`;
initEmbeds($("#featured-player"), [featured]);

/* ── TESTIMONIALS ──────────────────────────────────────── */
$("#testimonials").innerHTML = `
  <div class="container">
    <header class="section-head">
      <p class="kicker">Client feedback</p>
      <h2 data-split>In their words</h2>
    </header>
    <ul class="testimonial-grid" role="list">
      ${testimonials.map((t) => `
        <li class="reveal">
          <figure class="testimonial glass">
            <span class="quote-mark" aria-hidden="true">${icons.quote}</span>
            <blockquote><p>${esc(t.quote)}</p></blockquote>
            <figcaption>${t.author ? esc(t.author) + " · " : "Client · "}<span>${esc(t.context)}</span></figcaption>
          </figure>
        </li>`).join("")}
    </ul>
  </div>`;

/* ── SKILLS / EDUCATION / LANGUAGES ────────────────────── */
const bar = (s) => `
  <li class="skill">
    <div class="skill-row"><span>${esc(s.name)}</span><span class="skill-score">${s.score}<small>/100</small></span></div>
    <div class="skill-track" role="progressbar" aria-label="${esc(s.name)}" aria-valuenow="${s.score}" aria-valuemin="0" aria-valuemax="100"><span style="--w:${s.score}%"></span></div>
  </li>`;

$("#skills").innerHTML = `
  <div class="container">
    <header class="section-head">
      <p class="kicker">Tools, education & languages</p>
      <h2 data-split>The toolkit</h2>
    </header>
    <div class="skills-grid">
      <section class="panel glass reveal" aria-labelledby="h-software">
        <h3 id="h-software">Editing & design software</h3>
        <ul class="skill-list" role="list">${software.map(bar).join("")}</ul>
        <h3 id="h-ai" class="panel-sub">AI assistants <small>— used for workflow support, not editing</small></h3>
        <ul class="skill-list" role="list">${aiTools.map(bar).join("")}</ul>
      </section>
      <div class="skills-side">
        <section class="panel glass reveal" aria-labelledby="h-edu">
          <h3 id="h-edu">Education</h3>
          <ul class="edu-list" role="list">
            ${profile.education.map((e) => `
              <li><p class="edu-title">${esc(e.title)}</p>${e.place ? `<p class="edu-place">${esc(e.place)}</p>` : ""}${e.period ? `<span class="edu-period">${esc(e.period)}</span>` : ""}</li>`).join("")}
          </ul>
        </section>
        <section class="panel glass reveal" aria-labelledby="h-lang">
          <h3 id="h-lang">Languages</h3>
          <ul class="lang-list" role="list">
            ${profile.languages.map((l) => `<li><span>${esc(l.name)}</span><span class="lang-level">${esc(l.level)}</span></li>`).join("")}
          </ul>
          <h3 class="panel-sub">Interests</h3>
          <ul class="chip-list" role="list">${profile.interests.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>
        </section>
      </div>
    </div>
  </div>`;

/* ── CONTACT ───────────────────────────────────────────── */
$("#contact").innerHTML = `
  <div class="container">
    <div class="contact glass reveal">
      <div class="contact-copy">
        <p class="kicker">Contact</p>
        <h2 data-split>Let’s make your<br>next video.</h2>
        <p>Tell me about your project — the fastest way to reach me is by email or WhatsApp.</p>
        <div class="contact-actions">
          <a class="btn btn-primary" href="mailto:${contact.email}">${icons.mail} Email me</a>
          <a class="btn btn-glass" href="${contact.whatsapp}" target="_blank" rel="noopener noreferrer">${icons.whatsapp} WhatsApp<span class="sr-only"> (opens in a new tab)</span></a>
        </div>
        <ul class="contact-list" role="list">
          <li>${icons.mail}<a href="mailto:${contact.email}">${contact.email}</a></li>
          <li>${icons.call}<a href="${contact.phoneHref}">${esc(contact.phoneDisplay)}</a></li>
          <li>${icons.pin}<span>${esc(profile.location)}</span></li>
        </ul>
        ${socialLinksBlock()}
      </div>
      <form class="contact-form" id="contact-form" novalidate>
        <p class="form-note" id="form-note">${icons.mail} This form opens your email app with your message ready to send. Nothing is stored on this website.</p>
        <div class="field">
          <label for="f-name">Your name</label>
          <input id="f-name" name="name" type="text" autocomplete="name" required>
        </div>
        <div class="field">
          <label for="f-email">Your email</label>
          <input id="f-email" name="email" type="email" autocomplete="email" required>
        </div>
        <div class="field">
          <label for="f-type">Project type</label>
          <select id="f-type" name="type">
            <option value="">Select a service (optional)</option>
            ${services.map((s) => `<option>${esc(s.title)}</option>`).join("")}
            <option>Other</option>
          </select>
        </div>
        <div class="field">
          <label for="f-msg">Message</label>
          <textarea id="f-msg" name="message" rows="5" required></textarea>
        </div>
        <p class="form-error" id="form-error" role="alert" hidden></p>
        <button class="btn btn-primary btn-block" type="submit" aria-describedby="form-note">Open in email app ${icons.arrow}</button>
      </form>
    </div>
  </div>`;

function socialLinksBlock() {
  return `<ul class="social social-lg" role="list">${profile.social.map((s) => `
    <li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${icons[s.id]}<span>${s.label}</span><span class="sr-only"> (opens in a new tab)</span></a></li>`).join("")}</ul>`;
}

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
    err.textContent = "Please add your name, a valid email and a short message.";
    err.hidden = false;
    missing[0].focus();
    return;
  }
  err.hidden = true;
  const subject = `Project inquiry${type ? " — " + type : ""} from ${name}`;
  const body = `${msg}\n\n—\nName: ${name}\nEmail: ${email}${type ? "\nService: " + type : ""}`;
  window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

initDividers();
heroIntro($("#hero"));
startTimecode($("[data-timecode]"));
animateScope(document);
initScrollSpy();
initCvButtons();
initCraftPlayback();

/* ── MOTION CRAFT — five live micro-demos ──────────────── */
function craftTiles() {
  const tiles = [
    { key: "kinetic", title: "Kinetic Typography", text: "Words that move with rhythm and meaning.",
      demo: `<div class="demo demo-kinetic" aria-hidden="true">${[..."MOTION"].map((c, i) => `<span style="--i:${i}">${c}</span>`).join("")}</div>` },
    { key: "mg", title: "2D Motion Graphics", text: "Explainers built from clean, timed animation.",
      demo: `<div class="demo demo-mg" aria-hidden="true"><span class="ball"></span><span class="shadow"></span><span class="floor"></span><span class="sq"></span></div>` },
    { key: "shapes", title: "Animated Shapes", text: "Geometry that builds, morphs and resolves.",
      demo: `<div class="demo demo-shapes" aria-hidden="true">${glyph("yas", { size: 64, stroke: 1.5, cls: "s1" })}${glyph("rhombus", { size: 64, stroke: 1.5, cls: "s2" })}${glyph("tri", { size: 64, stroke: 1.5, cls: "s3" })}</div>` },
    { key: "transitions", title: "Graphic Transitions", text: "Cuts and wipes that carry energy between scenes.",
      demo: `<div class="demo demo-trans" aria-hidden="true"><span class="sc sc-a">A</span><span class="sc sc-b">B</span><span class="bar"></span></div>` },
    { key: "story", title: "Visual Storytelling", text: "Structure and pacing that keep viewers watching.",
      demo: `<div class="demo demo-story" aria-hidden="true"><span class="fr"><i></i></span><span class="fr"><i></i></span><span class="fr"><i></i></span><span class="tl"><b></b></span></div>` },
  ];
  return tiles.map((t, i) => `
    <li class="craft-tile glass reveal" data-craft="${t.key}">
      <div class="craft-stage">${t.demo}</div>
      <div class="craft-body">
        <p class="craft-num">${String(i + 1).padStart(2, "0")}</p>
        <h3>${t.title}</h3>
        <p>${t.text}</p>
      </div>
    </li>`).join("");
}

/* Demos only run while visible (saves battery on mobile). */
function initCraftPlayback() {
  const tiles = document.querySelectorAll(".craft-tile");
  if (!("IntersectionObserver" in window)) { tiles.forEach((t) => t.classList.add("is-running")); return; }
  const io = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle("is-running", e.isIntersecting)), { threshold: 0.2 });
  tiles.forEach((t) => io.observe(t));
}
