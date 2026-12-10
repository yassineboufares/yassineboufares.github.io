/**
 * Motion system — one animation language for the whole site.
 *
 *  • Text reveals   : headings split into words that rise out of a mask
 *  • Staggered entrances for cards (ScrollTrigger.batch)
 *  • Image masking  : media wipes open with clip-path
 *  • Amazigh dividers draw themselves between sections
 *  • Subtle parallax on [data-parallax] elements
 *  • Magnetic buttons on desktop pointers
 *
 * GSAP is vendored in assets/vendor. If it fails to load, or the visitor prefers
 * reduced motion, everything falls back to plain, fully visible content.
 */
const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;

export const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const hasGsap = !!(gsap && ScrollTrigger) && !reduceMotion;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const EASE = "expo.out";

if (hasGsap) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: EASE, duration: 1.1 });
  document.documentElement.classList.add("has-gsap");
}

/* ── Helpers ─────────────────────────────────────────────── */

/** Wrap each word of an element in a mask, preserving <br> and inline tags' text. */
export function splitWords(el) {
  if (el.dataset.splitDone) return el.querySelectorAll(".w-in");
  const walk = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(" "); return; }
          const w = document.createElement("span");
          w.className = "w";
          w.innerHTML = `<span class="w-in"></span>`;
          w.firstChild.textContent = part;
          frag.append(w);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1 && child.tagName !== "BR") walk(child);
    });
  };
  walk(el);
  el.dataset.splitDone = "1";
  if (!el.getAttribute("aria-label")) el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
  el.querySelectorAll(".w").forEach((w) => w.setAttribute("aria-hidden", "true"));
  return el.querySelectorAll(".w-in");
}

/* ── Fallback: IntersectionObserver reveal ───────────────── */
function fallbackReveal(scope) {
  const items = scope.querySelectorAll(".reveal:not(.is-in)");
  if (reduceMotion || !("IntersectionObserver" in window)) { items.forEach((i) => i.classList.add("is-in")); return; }
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
  items.forEach((i) => io.observe(i));
}

/* ── Scroll animations for a scope (page or freshly rendered block) ── */
export function animateScope(scope = document) {
  if (!hasGsap) { fallbackReveal(scope); scope.querySelectorAll(".tz-divider").forEach((d) => d.classList.add("is-in")); return; }

  // 1. Headings: word-by-word rise
  scope.querySelectorAll("[data-split]:not([data-split-anim])").forEach((el) => {
    el.dataset.splitAnim = "1";
    const words = splitWords(el);
    el.classList.add("is-in");
    gsap.from(words, {
      yPercent: 115, rotate: 4, duration: 1.15, stagger: 0.06,
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
    });
  });

  // 2. Kickers: line draws, text slides
  scope.querySelectorAll(".kicker:not([data-anim])").forEach((k) => {
    k.dataset.anim = "1";
    gsap.from(k, { x: -14, opacity: 0, duration: 0.9, scrollTrigger: { trigger: k, start: "top 90%", once: true } });
  });

  // 3. Staggered entrances
  const items = [...scope.querySelectorAll(".reveal:not(.is-in)")];
  items.forEach((i) => i.classList.add("is-in"));
  gsap.set(items, { opacity: 0, y: 36 });
  ScrollTrigger.batch(items, {
    start: "top 92%", once: true,
    onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 1.1, stagger: 0.09, overwrite: true, clearProps: "transform" }),
  });

  // 4. Image masking — media wipes open
  const media = [...scope.querySelectorAll("[data-mask]:not([data-mask-done])")];
  media.forEach((m) => (m.dataset.maskDone = "1"));
  gsap.set(media, { clipPath: "inset(0% 0% 100% 0%)" });
  ScrollTrigger.batch(media, {
    start: "top 92%", once: true,
    onEnter: (batch) => gsap.to(batch, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "expo.inOut", stagger: 0.1, clearProps: "clipPath" }),
  });

  // 5. Amazigh dividers draw themselves
  scope.querySelectorAll(".tz-divider:not([data-anim])").forEach((d) => {
    d.dataset.anim = "1";
    d.classList.add("is-in");
    const tl = gsap.timeline({ scrollTrigger: { trigger: d, start: "top 92%", once: true } });
    tl.from(d.querySelectorAll(".tz-line"), { scaleX: 0, duration: 1.4, ease: "expo.inOut" })
      .fromTo(d.querySelectorAll(".tz-mark path"), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.2, stagger: 0.12, ease: "power2.inOut" }, 0.3)
      .from(d.querySelectorAll(".tz-mark circle"), { scale: 0, transformOrigin: "50% 50%", duration: 0.6, stagger: 0.1 }, 0.9);
  });

  // 6. Glyphs that draw on scroll
  scope.querySelectorAll("[data-draw]:not([data-anim])").forEach((g) => {
    g.dataset.anim = "1";
    gsap.fromTo(g.querySelectorAll("path"), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2, ease: "power2.inOut", scrollTrigger: { trigger: g, start: "top 90%", once: true } });
  });

  // 7. Subtle parallax
  scope.querySelectorAll("[data-parallax]:not([data-anim])").forEach((el) => {
    el.dataset.anim = "1";
    const amt = parseFloat(el.dataset.parallax) || 0.15;
    gsap.fromTo(el, { yPercent: -amt * 50 }, { yPercent: amt * 50, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: 0.6 } });
  });

  // 8. Skill bars fill as they enter
  scope.querySelectorAll(".skill-list").forEach((list) => {
    ScrollTrigger.create({ trigger: list, start: "top 88%", once: true, onEnter: () => list.closest(".panel")?.classList.add("bars-in") });
  });

  initMagnetic(scope);
}

/* ── Magnetic buttons (desktop only) ─────────────────────── */
export function initMagnetic(scope = document) {
  if (!hasGsap || !finePointer) return;
  scope.querySelectorAll(".btn:not([data-mag]), .social a:not([data-mag]), [data-magnetic]:not([data-mag])").forEach((el) => {
    el.dataset.mag = "1";
    const strength = el.matches(".btn") ? 0.28 : 0.4;
    const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "elastic.out(1, 0.45)" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "elastic.out(1, 0.45)" });
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    });
    el.addEventListener("pointerleave", () => { xTo(0); yTo(0); });
  });
}

/* ── Hero opening sequence ───────────────────────────────── */
export function heroIntro(hero) {
  const glyphs = hero.querySelectorAll(".hero-glyph");
  if (!hasGsap) {
    hero.classList.add("intro-done");
    return;
  }
  const letters = hero.querySelectorAll(".hero-title .ch");
  const titleWords = hero.querySelectorAll(".hero-role > span");
  const frame = hero.querySelector(".portrait-reveal");
  const img = hero.querySelector(".portrait-reveal img");
  const wipe = hero.querySelector(".portrait-wipe");

  const tl = gsap.timeline({ defaults: { ease: EASE }, onComplete: () => hero.classList.add("intro-done") });
  tl.from(hero.querySelector(".eyebrow"), { y: 16, opacity: 0, duration: 0.8 }, 0.1)
    .from(letters, { yPercent: 120, rotate: 8, duration: 1.2, stagger: 0.035 }, 0.2)
    .from(titleWords, { y: 28, opacity: 0, filter: "blur(6px)", duration: 1, stagger: 0.12, clearProps: "filter" }, 0.65)
    .from(hero.querySelector(".role-underline"), { scaleX: 0, transformOrigin: "left center", duration: 1.2, ease: "expo.inOut" }, 1.0)
    .from(hero.querySelectorAll(".hero-lead, .hero-actions > *, .hero-insta"), { y: 24, opacity: 0, duration: 0.9, stagger: 0.07 }, 1.0)
    .from(hero.querySelectorAll(".metric"), { y: 30, opacity: 0, duration: 0.9, stagger: 0.08 }, 1.25);

  // Portrait: yellow wipe crosses, image is unmasked behind it
  if (frame && wipe) {
    tl.set(frame, { clipPath: "inset(0% 0% 100% 0%)" }, 0)
      .fromTo(wipe, { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: 0.6, ease: "expo.in" }, 0.35)
      .set(frame, { clipPath: "inset(0% 0% 0% 0%)" }, 0.95)
      .to(wipe, { scaleY: 0, transformOrigin: "50% 0%", duration: 0.8, ease: "expo.out" }, 0.95)
      .from(img, { scale: 1.25, duration: 1.8, ease: "expo.out" }, 0.95)
      .from(hero.querySelectorAll(".portrait-cap > *, .frame-tag"), { y: 12, opacity: 0, duration: 0.7, stagger: 0.08 }, 1.4);
  }
  // Amazigh glyphs draw on, then drift
  tl.fromTo(hero.querySelectorAll(".hero-glyph path"), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2.4, stagger: 0.15, ease: "power2.inOut" }, 0.4);
  glyphs.forEach((g, i) => {
    gsap.to(g, { rotate: i % 2 ? -360 : 360, duration: 90 + i * 25, ease: "none", repeat: -1 });
    gsap.to(g, { y: (i % 2 ? -1 : 1) * 60, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.8 } });
  });

  // Pointer parallax on desktop
  if (finePointer) {
    const layers = [...glyphs].map((g, i) => ({ x: gsap.quickTo(g, "x", { duration: 1.4 }), d: (i + 1) * 8 }));
    const pX = gsap.quickTo(hero.querySelector(".hero-visual"), "x", { duration: 1.4 });
    const pY = gsap.quickTo(hero.querySelector(".hero-visual"), "y", { duration: 1.4 });
    hero.addEventListener("pointermove", (e) => {
      const nx = e.clientX / window.innerWidth - 0.5, ny = e.clientY / window.innerHeight - 0.5;
      layers.forEach((l) => l.x(nx * l.d * 3));
      pX(nx * -10); pY(ny * -8);
    });
  }
  return tl;
}

/** Running SMPTE-style timecode (25 fps) — a small editor's signature. */
export function startTimecode(el) {
  if (!el) return;
  const fps = 25, t0 = performance.now();
  const pad = (n) => String(n).padStart(2, "0");
  const render = (ms) => {
    const f = Math.floor((ms / 1000) * fps);
    el.textContent = `${pad(Math.floor(f / (fps * 3600)))}:${pad(Math.floor(f / (fps * 60)) % 60)}:${pad(Math.floor(f / fps) % 60)}:${pad(f % fps)}`;
  };
  if (reduceMotion) { render(0); return; }
  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(el);
  const loop = (now) => { if (visible && !document.hidden) render(now - t0); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}

export function refresh() { if (hasGsap) ScrollTrigger.refresh(); }
