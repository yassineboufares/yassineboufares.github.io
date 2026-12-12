/**
 * Shared chrome for every page: header (with language switcher), mobile menu, footer.
 * Each HTML page sets <body data-root="…"> (path back to the site root).
 */
import { profile } from "../../data/profile.js";
import { categories } from "../../data/categories.js";
import { icons } from "./icons.js";
import { LANGS, lang, setLang, t, L } from "./i18n.js";
import { refresh as refreshMotion } from "./motion.js";

export const ROOT = document.body.dataset.root || "";
export const asset = (path) => ROOT + path;
export const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const page = document.body.dataset.page;
const isHome = page === "home";
const sectionHref = (id) => (isHome ? `#${id}` : `${ROOT}index.html#${id}`);

// Who I am → what I offer → my work → how I work → what clients say → contact → full CV.
const NAV = ["about", "services", "work", "process", "reviews", "contact", "cv"];
const navTarget = (id) => (id === "reviews" ? "testimonials" : id === "cv" ? "experience" : id);

/**
 * Personal logo: the original SVG file (assets/img/logo.svg) shown unmodified. The file's
 * artboard is 1080×1080 with the mark in the middle, so the viewBox frames just the mark.
 */
export const brandLogo = (cls = "brand-mark") =>
  `<svg class="${cls}" viewBox="378 398 330 286" aria-hidden="true" focusable="false"><image href="${asset("assets/img/logo.svg")}" width="1080" height="1080"/></svg>`;

export const socialLinks =(cls = "social") => `
  <ul class="${cls}" role="list">
    ${profile.social.map((s) => `
      <li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" aria-label="${s.label} — ${esc(s.handle)}${t("newtab")}" title="${s.label}">${icons[s.id]}</a></li>`).join("")}
  </ul>`;

export const langSwitch = (cls = "") => `
  <div class="lang-switch ${cls}" role="group" aria-label="${t("lang.label")}">
    ${LANGS.map((l) => `<button type="button" data-lang="${l.code}" lang="${l.code}" aria-pressed="${l.code === lang()}" title="${l.name}"><span aria-hidden="true">${l.label}</span><span class="sr-only">${l.name}</span></button>`).join("")}
  </div>`;

let menuOpen = false;

function renderHeader() {
  const el = document.getElementById("site-header");
  if (!el) return;
  el.className = "site-header";
  el.innerHTML = `
    <span class="scroll-progress" aria-hidden="true"></span>
    <div class="header-inner glass">
      <a class="brand" href="${isHome ? "#top" : ROOT + "index.html"}" aria-label="${esc(profile.name)} — ${t("home")}">
        ${brandLogo()}
        <span class="brand-name" dir="ltr">${esc(profile.name)}</span>
      </a>
      <nav class="main-nav" aria-label="${t("nav.primary")}">
        <ul role="list">
          ${NAV.map((n) => `<li><a href="${sectionHref(navTarget(n))}" data-nav="${navTarget(n)}">${t("nav." + n)}</a></li>`).join("")}
        </ul>
      </nav>
      <div class="header-actions">
        ${langSwitch("lang-header")}
        ${socialLinks("social social-header")}
        <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="${t("menu.open")}">${icons.menu}</button>
      </div>
    </div>
    <div class="mobile-menu glass" id="mobile-menu" hidden>
      ${langSwitch("lang-mobile")}
      <nav aria-label="${t("nav.mobile")}">
        <ul role="list">
          ${NAV.map((n) => `<li><a href="${sectionHref(navTarget(n))}" data-nav="${navTarget(n)}">${t("nav." + n)}</a></li>`).join("")}
        </ul>
        <p class="mobile-sub">${t("nav.portfolio")}</p>
        <ul role="list" class="mobile-cats">
          ${categories.map((c) => `<li><a href="${ROOT}portfolio/${c.slug}/">${esc(L(c.title))}</a></li>`).join("")}
        </ul>
      </nav>
      ${socialLinks("social")}
    </div>`;

  const toggle = el.querySelector(".menu-toggle");
  const menu = el.querySelector("#mobile-menu");
  const setOpen = (open, focus = true) => {
    menuOpen = open;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? t("menu.close") : t("menu.open"));
    toggle.innerHTML = open ? icons.close : icons.menu;
    menu.hidden = !open;
    document.body.classList.toggle("menu-open", open);
    if (open && focus) menu.querySelector("a")?.focus();
  };
  toggle.addEventListener("click", () => setOpen(menu.hidden));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
  el._setOpen = setOpen;
  if (menuOpen) setOpen(true, false);

  el.querySelectorAll("[data-lang]").forEach((b) => b.addEventListener("click", () => {
    const code = b.dataset.lang;
    setLang(code);
    // keep keyboard focus on the same control after re-render
    requestAnimationFrame(() => document.querySelector(`#site-header ${b.closest(".lang-mobile") ? ".lang-mobile" : ".lang-header"} [data-lang="${code}"]`)?.focus());
  }));
}

function renderFooter() {
  const el = document.getElementById("site-footer");
  if (!el) return;
  el.className = "site-footer";
  const { contact } = profile;
  el.innerHTML = `
    <div class="container footer-inner">
      <div class="footer-brand">
        ${brandLogo()}
        <div>
          <p class="footer-name" dir="ltr">${esc(profile.name)}</p>
          <p class="footer-title">${esc(L(profile.title))} · ${esc(L(profile.location))}</p>
        </div>
      </div>
      <nav class="footer-nav" aria-label="${t("nav.footer")}">
        <ul role="list">
          ${categories.map((c) => `<li><a href="${ROOT}portfolio/${c.slug}/">${esc(L(c.title))}</a></li>`).join("")}
          <li><a href="mailto:${contact.email}" dir="ltr">${contact.email}</a></li>
        </ul>
      </nav>
      ${socialLinks("social")}
    </div>
    <div class="container footer-bottom">
      <p>© <span data-year></span> <span dir="ltr">${esc(profile.name)}</span>. ${t("footer.note")}</p>
      <a href="${isHome ? "#top" : ROOT + "index.html"}" class="text-link">${t("footer.top")}</a>
    </div>`;
  el.querySelector("[data-year]").textContent = new Date().getFullYear();
}

export function renderChrome() {
  renderHeader();
  renderFooter();
  const skip = document.querySelector(".skip-link");
  if (skip) skip.textContent = t("skip");
}

/* One-time global listeners */
document.addEventListener("keydown", (e) => {
  const header = document.getElementById("site-header");
  if (e.key === "Escape" && menuOpen) { header._setOpen?.(false); header.querySelector(".menu-toggle")?.focus(); }
});
window.matchMedia("(min-width: 1100px)").addEventListener("change", (e) => e.matches && document.getElementById("site-header")._setOpen?.(false));
// Header background + reading-progress bar (one rAF-throttled scroll handler).
let scrollTick = false;
const onScroll = () => {
  if (scrollTick) return;
  scrollTick = true;
  requestAnimationFrame(() => {
    scrollTick = false;
    const header = document.getElementById("site-header");
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    header.style.setProperty("--progress", max > 0 ? (window.scrollY / max).toFixed(4) : 0);
  });
};
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll, { passive: true });

/** Highlight the nav item for the section in view (home page only). */
let spy;
export function initScrollSpy() {
  if (!isHome || !("IntersectionObserver" in window)) return;
  spy?.disconnect();
  spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const id = e.target.dataset.spy;
      document.querySelectorAll("[data-nav]").forEach((l) => {
        const on = l.dataset.nav === id;
        l.classList.toggle("is-active", on);
        on ? l.setAttribute("aria-current", "true") : l.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("[data-spy]").forEach((s) => spy.observe(s));
}

/** Check if a static file exists (for CV / portrait placeholders). */
const existsCache = {};
export function fileExists(path) {
  existsCache[path] ??= fetch(path, { method: "HEAD", cache: "no-store" }).then((r) => r.ok).catch(() => false);
  return existsCache[path];
}

/** Download CV buttons: disable gracefully if the PDF hasn't been added yet. */
export async function initCvButtons() {
  const buttons = document.querySelectorAll("[data-cv]");
  if (!buttons.length) return;
  const href = asset(profile.cv);
  const ok = await fileExists(href);
  buttons.forEach((b) => {
    if (ok) { b.href = href; b.setAttribute("download", ""); return; }
    b.removeAttribute("href");
    b.setAttribute("aria-disabled", "true");
    b.classList.add("is-disabled");
    b.querySelector(".btn-label").textContent = t("hero.cvSoon");
  });
}

/**
 * Re-render a page in place when the language changes, keeping the reader's position:
 * remember which section is at the top of the viewport and its offset, then restore it.
 */
export function onLangChange(rerender) {
  document.addEventListener("langchange", () => {
    const anchors = [...document.querySelectorAll("main [id], main section, main [data-anchor]")];
    const top = anchors.find((a) => a.getBoundingClientRect().bottom > 90);
    const id = top?.id || top?.dataset.anchor;
    const offset = top ? top.getBoundingClientRect().top : 0;
    const html = document.documentElement;
    const startY = window.scrollY;
    html.style.scrollBehavior = "auto";
    renderChrome();
    rerender();
    refreshMotion();
    const restore = () => {
      if (!id || startY <= 10) return;
      const el = document.getElementById(id) || document.querySelector(`[data-anchor="${id}"]`);
      if (el) window.scrollTo(0, window.scrollY + el.getBoundingClientRect().top - offset);
    };
    restore();
    requestAnimationFrame(() => { restore(); requestAnimationFrame(() => { restore(); html.style.scrollBehavior = ""; }); });
  });
}

renderChrome();
onScroll();

/* Liquid glass: the light on a glass surface follows the pointer (desktop, full motion only). */
if (matchMedia("(hover: hover) and (pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let raf = 0, target = null, ev = null;
  document.addEventListener("pointermove", (e) => {
    ev = e; target = e.target.closest?.(".glass, .btn-glass, .header-inner");
    if (!target || raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      if (!target) return;
      const r = target.getBoundingClientRect();
      target.style.setProperty("--mx", `${((ev.clientX - r.left) / r.width) * 100}%`);
      target.style.setProperty("--my", `${((ev.clientY - r.top) / r.height) * 100}%`);
    });
  }, { passive: true });
}
