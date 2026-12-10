/**
 * Motion system — one animation language for the whole site.
 *
 *  • Text reveals   : headings split into words that rise out of a mask
 *  • Staggered entrances (IntersectionObserver + GSAP), scrubbed parallax (ScrollTrigger)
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
export function animateScope(scope = document, { instant = false } = {}) {
  if (!hasGsap || instant) {
    if (instant) scope.querySelectorAll(".reveal").forEach((i) => i.classList.add("is-in"));
    else fallbackReveal(scope);
    scope.querySelectorAll(".tz-divider, [data-split]").forEach((d) => d.classList.add("is-in"));
    scope.querySelectorAll(".panel").forEach((p) => p.classList.add("bars-in"));
    if (hasGsap) { initParallax(scope); initMagnetic(scope); }
    return;
  }

  // Entrance animations are driven by an IntersectionObserver: it fires reliably for
  // elements already in view on load, after a restored scroll position, or on scroll.
  const prep = [];

  // 1. Headings: word-by-word rise
  scope.querySelectorAll("[data-split]:not([data-split-anim])").forEach((el) => {
    el.dataset.splitAnim = "1";
    const words = splitWords(el);
    el.classList.add("is-in");
    gsap.set(words, { yPercent: 115, rotate: 4 });
    prep.push([el, () => gsap.to(words, { yPercent: 0, rotate: 0, duration: 1.15, stagger: 0.06 })]);
  });

  // 2. Kickers
  scope.querySelectorAll(".kicker:not([data-anim])").forEach((k) => {
    k.dataset.anim = "1";
    gsap.set(k, { x: -14, opacity: 0 });
    prep.push([k, () => gsap.to(k, { x: 0, opacity: 1, duration: 0.9 })]);
  });

  // 3. Staggered entrances
  scope.querySelectorAll(".reveal:not(.is-in)").forEach((el) => {
    el.classList.add("is-in");
    gsap.set(el, { opacity: 0, y: 36 });
    prep.push([el, (i) => gsap.to(el, { opacity: 1, y: 0, duration: 1.1, delay: i * 0.09, clearProps: "transform" })]);
  });

  // 4. Image masking — media wipes open
  scope.querySelectorAll("[data-mask]:not([data-mask-done])").forEach((m) => {
    m.dataset.maskDone = "1";
    gsap.set(m, { clipPath: "inset(0% 0% 100% 0%)" });
    // observe the parent: a fully clipped element has no visible area, so it would never "intersect"
    prep.push([m.parentElement || m, (i) => gsap.to(m, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, delay: i * 0.1, ease: "expo.inOut", clearProps: "clipPath" })]);
  });

  // 5. Amazigh dividers draw themselves
  scope.querySelectorAll(".tz-divider:not([data-anim])").forEach((d) => {
    d.dataset.anim = "1";
    d.classList.add("is-in");
    const lines = d.querySelectorAll(".tz-line"), paths = d.querySelectorAll(".tz-mark path"), dots = d.querySelectorAll(".tz-mark circle");
    gsap.set(lines, { scaleX: 0 }); gsap.set(paths, { strokeDasharray: 1, strokeDashoffset: 1 }); gsap.set(dots, { scale: 0, transformOrigin: "50% 50%" });
    prep.push([d, () => gsap.timeline()
      .to(lines, { scaleX: 1, duration: 1.4, ease: "expo.inOut" })
      .to(paths, { strokeDashoffset: 0, duration: 1.2, stagger: 0.12, ease: "power2.inOut" }, 0.3)
      .to(dots, { scale: 1, duration: 0.6, stagger: 0.1 }, 0.9)]);
  });

  // 6. Glyphs that draw on
  scope.querySelectorAll("[data-draw]:not([data-anim])").forEach((g) => {
    g.dataset.anim = "1";
    const paths = g.querySelectorAll("path");
    gsap.set(paths, { strokeDasharray: 1, strokeDashoffset: 1 });
    prep.push([g, () => gsap.to(paths, { strokeDashoffset: 0, duration: 2, ease: "power2.inOut" })]);
  });

  // 7. Skill bars
  scope.querySelectorAll(".skill-list").forEach((list) => prep.push([list, () => list.closest(".panel")?.classList.add("bars-in")]));

  whenVisible(prep);
  initParallax(scope);
  initMagnetic(scope);
}

/** Run each [element, play(i)] once when it first enters the viewport; staggers siblings entering together. */
let entranceIO;
const entranceJobs = new WeakMap();
function whenVisible(pairs) {
  entranceIO ??= new IntersectionObserver((entries) => {
    let i = 0;
    entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top).forEach((e) => {
      const jobs = entranceJobs.get(e.target) || [];
      entranceIO.unobserve(e.target);
      entranceJobs.delete(e.target);
      const n = i++;
      jobs.forEach((job) => job(n));
    });
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0.01 });
  pairs.forEach(([el, play]) => {
    const list = entranceJobs.get(el);
    if (list) list.push(play); else { entranceJobs.set(el, [play]); entranceIO.observe(el); }
  });
}

/** Kill all scroll-driven animations (before a re-render). */
export function resetMotion() {
  if (!hasGsap) return;
  entranceIO?.disconnect();
  entranceIO = null;
  ScrollTrigger.getAll().forEach((st) => st.kill());
  // kill only tweens whose targets are no longer in the page
  gsap.globalTimeline.getChildren(true, true, false).forEach((tw) => {
    const targets = tw.targets ? tw.targets() : [];
    if (targets.some((el) => el instanceof Element && !el.isConnected)) tw.kill();
  });
}

function initParallax(scope) {
  // Subtle parallax
  scope.querySelectorAll("[data-parallax]:not([data-anim])").forEach((el) => {
    el.dataset.anim = "1";
    const amt = parseFloat(el.dataset.parallax) || 0.15;
    gsap.fromTo(el, { yPercent: -amt * 50 }, { yPercent: amt * 50, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: 0.6 } });
  });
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
export function heroIntro(hero, { instant = false } = {}) {
  const glyphs = hero.querySelectorAll(".hero-glyph");
  if (!hasGsap) {
    hero.classList.add("intro-done");
    return;
  }
  if (instant) {
    hero.classList.add("intro-done");
    ambient(hero, glyphs);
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
  ambient(hero, glyphs);
  return tl;
}

/** Slow ambient motion: glyph rotation, topo drift, scroll + pointer parallax. */
function ambient(hero, glyphs) {
  const topo = hero.querySelector(".hero-topo");
  if (topo) gsap.to(topo, { yPercent: 12, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.8 } });
  glyphs.forEach((g, i) => {
    gsap.to(g, { rotate: i % 2 ? -360 : 360, duration: 90 + i * 25, ease: "none", repeat: -1 });
    gsap.to(g, { y: (i % 2 ? -1 : 1) * 60, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.8 } });
  });

  // Pointer parallax on desktop
  if (finePointer) {
    const layers = [...glyphs].map((g, i) => ({ x: gsap.quickTo(g, "x", { duration: 1.4 }), d: (i + 1) * 8 }));
    const pX = gsap.quickTo(hero.querySelector(".hero-visual"), "x", { duration: 1.4 });
    const pY = gsap.quickTo(hero.querySelector(".hero-visual"), "y", { duration: 1.4 });
    // one listener per hero element; it always drives the latest rendered layers
    hero._pointer = { layers, pX, pY, topo };
    if (!hero._pointerBound) {
      hero._pointerBound = true;
      hero.addEventListener("pointermove", (e) => {
        const { layers, pX, pY, topo } = hero._pointer;
        const nx = e.clientX / window.innerWidth - 0.5, ny = e.clientY / window.innerHeight - 0.5;
        layers.forEach((l) => l.x(nx * l.d * 3));
        pX(nx * -10); pY(ny * -8);
        if (topo) gsap.to(topo, { x: nx * -24, duration: 2, overwrite: "auto" });
      });
    }
  }
}

/** Running SMPTE-style timecode (25 fps) — a small editor's signature. One loop, re-targets after re-renders. */
let tcStarted = false;
export function startTimecode() {
  const fps = 25, t0 = performance.now();
  const pad = (n) => String(n).padStart(2, "0");
  const render = (ms) => {
    const el = document.querySelector("[data-timecode]");
    if (!el) return;
    const f = Math.floor((ms / 1000) * fps);
    el.textContent = `${pad(Math.floor(f / (fps * 3600)))}:${pad(Math.floor(f / (fps * 60)) % 60)}:${pad(Math.floor(f / fps) % 60)}:${pad(f % fps)}`;
  };
  if (reduceMotion || tcStarted) { if (reduceMotion) render(0); return; }
  tcStarted = true;
  const loop = (now) => { if (!document.hidden && window.scrollY < window.innerHeight * 1.5) render(now - t0); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}

export function refresh() { if (hasGsap) ScrollTrigger.refresh(); }
