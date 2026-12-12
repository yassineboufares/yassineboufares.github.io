/**
 * Motion system — one animation language for the whole site (GSAP + ScrollTrigger, vendored).
 *
 * Two levels, so the site is never static:
 *  • full   — word reveals, staggered entrances, image masks + zoom, parallax, magnetic buttons,
 *             scroll-linked timelines, ambient hero drift.
 *  • gentle — used when the visitor's system asks for reduced motion (e.g. Windows
 *             "Animation effects" off): short fades and small rises, masks and scroll-linked
 *             progress only. No parallax, no magnetic pull, no continuous rotation.
 * URL override for previews: ?motion=full | gentle | off.
 * If GSAP fails to load, content is shown fully visible (CSS .reveal fallback).
 */
const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;

const override = new URLSearchParams(location.search).get("motion");
const systemReduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/** True when large or continuous movement should be avoided. */
export const reduceMotion = override === "full" ? false : override === "gentle" || systemReduce;
export const hasGsap = !!(gsap && ScrollTrigger) && override !== "off";
/** Gentle level: GSAP on, but only fades, small rises and scroll-linked progress. */
export const gentle = hasGsap && reduceMotion;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const EASE = "expo.out";
/** Soft spring for cards: settles with a barely visible overshoot (no bounce). */
const SPRING = gentle ? EASE : "back.out(1.15)";
const K = gentle ? 0.6 : 1;           // movement distance factor
const T = gentle ? 0.85 : 1;          // duration factor

if (hasGsap) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: EASE, duration: 1.1 * T });
  document.documentElement.classList.add("has-gsap", gentle ? "motion-gentle" : "motion-full");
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

/* ── Fallback: IntersectionObserver reveal (no GSAP) ─────── */
function fallbackReveal(scope) {
  const items = scope.querySelectorAll(".reveal:not(.is-in)");
  if (!("IntersectionObserver" in window)) { items.forEach((i) => i.classList.add("is-in")); return; }
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
  items.forEach((i) => io.observe(i));
}

const staggerItems = (box) => box.dataset.stagger ? box.querySelectorAll(box.dataset.stagger) : box.children;

/* ── Scroll animations for a scope (page or freshly rendered block) ── */
export function animateScope(scope = document, { instant = false } = {}) {
  if (!hasGsap || instant) {
    if (instant) scope.querySelectorAll(".reveal").forEach((i) => i.classList.add("is-in"));
    else fallbackReveal(scope);
    scope.querySelectorAll(".tz-divider, [data-split]").forEach((d) => d.classList.add("is-in"));
    scope.querySelectorAll(".panel").forEach((p) => p.classList.add("bars-in"));
    if (hasGsap) { initParallax(scope); initMagnetic(scope); initTimelines(scope); }
    return;
  }

  // Entrance animations are driven by an IntersectionObserver: it fires reliably for
  // elements already in view on load, after a restored scroll position, or on scroll.
  const prep = [];

  // 1. Headings: word-by-word rise out of a mask
  scope.querySelectorAll("[data-split]:not([data-split-anim])").forEach((el) => {
    el.dataset.splitAnim = "1";
    const words = splitWords(el);
    el.classList.add("is-in");
    if (gentle) gsap.set(words, { yPercent: 40, opacity: 0 });
    else gsap.set(words, { yPercent: 115, rotate: 4 });
    prep.push([el, () => gsap.to(words, { yPercent: 0, rotate: 0, opacity: 1, duration: 1.15 * T, stagger: 0.06 })]);
  });

  // 2. Kickers slide in
  scope.querySelectorAll(".kicker:not([data-anim])").forEach((k) => {
    k.dataset.anim = "1";
    gsap.set(k, { x: -24 * K, opacity: 0 });
    prep.push([k, () => gsap.to(k, { x: 0, opacity: 1, duration: 0.9 * T })]);
  });

  // 3. Single entrances
  scope.querySelectorAll(".reveal:not(.is-in)").forEach((el) => {
    el.classList.add("is-in");
    gsap.set(el, { opacity: 0, y: 48 * K, scale: gentle ? 1 : 0.965 });
    prep.push([el, (i) => gsap.to(el, { opacity: 1, y: 0, scale: 1, duration: 1.1 * T, delay: i * 0.09, ease: SPRING, clearProps: "transform,opacity" })]);
  });

  // 4. Groups: children enter one after another when the group comes into view
  scope.querySelectorAll("[data-stagger]:not([data-stagger-anim])").forEach((box) => {
    box.dataset.staggerAnim = "1";
    const items = [...staggerItems(box)];
    if (!items.length) return;
    const from = box.dataset.from === "side"
      ? { opacity: 0, x: (document.documentElement.dir === "rtl" ? -90 : 90) * K }
      : { opacity: 0, y: 60 * K, scale: gentle ? 1 : 0.96 };
    gsap.set(items, from);
    prep.push([box, () => gsap.to(items, { opacity: 1, x: 0, y: 0, scale: 1, duration: 1.05 * T, stagger: 0.1, ease: SPRING, clearProps: "transform,opacity" })]);
  });

  // 5. Image masking — media wipes open, the picture settles from a slight zoom
  scope.querySelectorAll("[data-mask]:not([data-mask-done])").forEach((m) => {
    m.dataset.maskDone = "1";
    gsap.set(m, { clipPath: "inset(0% 0% 100% 0%)" });
    const pic = m.querySelector("img");
    // observe the parent: a fully clipped element has no visible area, so it would never "intersect"
    prep.push([m.parentElement || m, (i) => {
      gsap.to(m, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3 * T, delay: i * 0.1, ease: "expo.inOut", clearProps: "clipPath" });
      if (pic) gsap.fromTo(pic, { scale: gentle ? 1.08 : 1.18 }, { scale: 1, duration: 1.8 * T, delay: i * 0.1 + 0.2, clearProps: "transform" });
    }]);
  });

  // 6. Amazigh dividers draw themselves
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

  // 7. Glyphs that draw on
  scope.querySelectorAll("[data-draw]:not([data-anim])").forEach((g) => {
    g.dataset.anim = "1";
    const paths = g.querySelectorAll("path");
    gsap.set(paths, { strokeDasharray: 1, strokeDashoffset: 1 });
    prep.push([g, () => gsap.to(paths, { strokeDashoffset: 0, duration: 2, ease: "power2.inOut" })]);
  });

  // 8. Display words that rise letter by letter (HUMAI)
  scope.querySelectorAll("[data-letters]:not([data-anim])").forEach((w) => {
    w.dataset.anim = "1";
    const letters = w.querySelectorAll("i");
    gsap.set(letters, gentle ? { yPercent: 40, opacity: 0 } : { yPercent: 90, opacity: 0, rotate: 6 });
    prep.push([w, () => gsap.to(letters, { yPercent: 0, opacity: 1, rotate: 0, duration: 1.1 * T, stagger: 0.09, ease: "expo.out", clearProps: "transform,opacity" })]);
  });

  // 9. Skill bars
  scope.querySelectorAll(".skill-list").forEach((list) => prep.push([list, () => list.closest(".panel")?.classList.add("bars-in")]));

  // 10. Sections settle into place: a light scale + opacity lift as each one scrolls in,
  //     so moving between sections reads as one continuous surface (scroll-linked, full level only)
  if (!gentle) scope.querySelectorAll(".section > .container:not([data-depth])").forEach((c) => {
    c.dataset.depth = "1";
    gsap.fromTo(c, { scale: 0.97, opacity: 0.6, transformOrigin: "50% 0%" }, { scale: 1, opacity: 1, ease: "none",
      scrollTrigger: { trigger: c, start: "top 96%", end: "top 58%", scrub: 0.7 } });
  });

  whenVisible(prep);
  initParallax(scope);
  initMagnetic(scope);
  initTimelines(scope);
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
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.01 });
  pairs.forEach(([el, play]) => {
    const list = entranceJobs.get(el);
    if (list) list.push(play); else { entranceJobs.set(el, [play]); entranceIO.observe(el); }
  });
}

/**
 * Scroll-linked timelines ([data-timeline]): the line fills as the visitor scrolls, and each
 * step ([data-step]) lights up when it reaches the reading line. Driven by the visitor's own
 * scrolling, so it runs at both motion levels.
 */
function initTimelines(scope) {
  scope.querySelectorAll("[data-timeline]:not([data-tl-anim])").forEach((list) => {
    list.dataset.tlAnim = "1";
    const fill = list.querySelector(".tl-fill");
    const steps = [...list.querySelectorAll("[data-step]")];
    if (fill) {
      gsap.fromTo(fill, { scaleY: 0 }, { scaleY: 1, ease: "none",
        scrollTrigger: { trigger: list, start: "top 72%", end: "bottom 60%", scrub: gentle ? true : 0.5 } });
    }
    steps.forEach((step) => {
      const parts = step.querySelectorAll("[data-step-part]");
      gsap.set(parts, { opacity: 0, y: 34 * K });
      ScrollTrigger.create({
        trigger: step, start: "top 78%",
        onEnter: () => {
          step.classList.add("is-active");
          gsap.to(parts, { opacity: 1, y: 0, duration: 0.9 * T, stagger: 0.09, overwrite: true, clearProps: "transform,opacity" });
        },
        onLeaveBack: () => step.classList.remove("is-active"),
      });
    });
  });
}

/** Kill all scroll-driven animations (before a re-render). */
export function resetMotion() {
  if (!hasGsap) return;
  // static parallax layers (outside the re-rendered sections) need new triggers after a re-render
  document.querySelectorAll("[data-parallax][data-anim]").forEach((el) => delete el.dataset.anim);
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
  if (gentle) return;
  scope.querySelectorAll("[data-parallax]:not([data-anim])").forEach((el) => {
    el.dataset.anim = "1";
    const amt = parseFloat(el.dataset.parallax) || 0.15;
    gsap.fromTo(el, { yPercent: -amt * 50 }, { yPercent: amt * 50, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: 0.6 } });
  });
}

/* ── Magnetic buttons (desktop, full motion only) ────────── */
export function initMagnetic(scope = document) {
  if (!hasGsap || gentle || !finePointer) return;
  scope.querySelectorAll(".btn:not([data-mag]), .social a:not([data-mag]), .t-arrow:not([data-mag]), [data-magnetic]:not([data-mag])").forEach((el) => {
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
  tl.from(hero.querySelector(".eyebrow"), { y: 16 * K, opacity: 0, duration: 0.8 }, 0.1)
    .from(letters, gentle ? { yPercent: 35, opacity: 0, duration: 0.8, stagger: 0.03 } : { yPercent: 120, rotate: 8, duration: 1.2, stagger: 0.035 }, 0.2)
    .from(titleWords, { y: 28 * K, opacity: 0, filter: "blur(6px)", duration: 1 * T, stagger: 0.12, clearProps: "filter" }, 0.65)
    .from(hero.querySelector(".role-underline"), { scaleX: 0, transformOrigin: "left center", duration: 1.2, ease: "expo.inOut" }, 1.0)
    .from(hero.querySelectorAll(".hero-lead, .hero-actions > *, .hero-insta"), { y: 24 * K, opacity: 0, duration: 0.9 * T, stagger: 0.08 }, 1.0)
    .from(hero.querySelector(".portrait"), { y: 48 * K, opacity: 0, duration: 1.5 * T, clearProps: "transform,opacity" }, 0.25)
    .from(hero.querySelector(".scroll-cue"), { opacity: 0, y: 10 * K, duration: 0.8 }, 1.6);

  // Portrait: yellow wipe crosses, image is unmasked behind it
  if (frame && wipe) {
    tl.set(frame, { clipPath: "inset(0% 0% 100% 0%)" }, 0)
      .fromTo(wipe, { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: 0.6, ease: "expo.in" }, 0.35)
      .set(frame, { clipPath: "inset(0% 0% 0% 0%)" }, 0.95)
      .to(wipe, { scaleY: 0, transformOrigin: "50% 0%", duration: 0.8, ease: "expo.out" }, 0.95)
      .from(img, { scale: gentle ? 1.06 : 1.25, duration: 1.8, ease: "expo.out" }, 0.95)
      .from(hero.querySelectorAll(".portrait-cap > *"), { y: 12 * K, opacity: 0, duration: 0.7, stagger: 0.08 }, 1.4)
      .from(hero.querySelectorAll(".portrait-corner"), { scale: 0.4, opacity: 0, duration: 1, stagger: 0.1 }, 1.2);
  }
  // Amazigh glyphs draw on, then drift
  tl.fromTo(hero.querySelectorAll(".hero-glyph path"), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2.4, stagger: 0.15, ease: "power2.inOut" }, 0.4);
  ambient(hero, glyphs);
  return tl;
}

/** Ambient motion (full level): glyph rotation, background drift, scroll + pointer parallax. */
function ambient(hero, glyphs) {
  if (gentle) return;
  const topo = hero.querySelector(".hero-topo");
  if (topo) gsap.to(topo, { yPercent: 12, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.8 } });
  // the portrait drifts up slightly slower than the page while leaving the hero
  const visual = hero.querySelector(".portrait");
  if (visual) gsap.to(visual, { yPercent: -8, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.8 } });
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

/** Category switch / content swap: cards rise in with a short stagger. */
export function swapIn(items) {
  const list = [...items];
  if (!list.length || !hasGsap) return;
  gsap.fromTo(list, { y: 40 * K, opacity: 0, scale: gentle ? 1 : 0.97 }, { y: 0, opacity: 1, scale: 1, duration: 0.9 * T, stagger: 0.06, ease: EASE, clearProps: "transform,opacity", overwrite: true });
}

export function refresh() { if (hasGsap) ScrollTrigger.refresh(); }
