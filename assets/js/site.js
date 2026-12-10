/**
 * Shared chrome for every page: header, mobile menu, footer, reveal-on-scroll.
 * Each HTML page sets <body data-root="…"> (path back to the site root).
 */
import { profile } from "../../data/profile.js";
import { categories } from "../../data/categories.js";
import { icons } from "./icons.js";

export const ROOT = document.body.dataset.root || "";
export const asset = (path) => ROOT + path;
export const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const isHome = document.body.dataset.page === "home";
const sectionHref = (id) => (isHome ? `#${id}` : `${ROOT}index.html#${id}`);

const NAV = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "services", label: "Services" },
  { id: "work", label: "Work" },
  { id: "contact", label: "Contact" },
];

export const socialLinks = (cls = "social") => `
  <ul class="${cls}" role="list">
    ${profile.social.map((s) => `
      <li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" aria-label="${s.label} — ${esc(s.handle)} (opens in a new tab)" title="${s.label}">${icons[s.id]}</a></li>`).join("")}
  </ul>`;

function renderHeader() {
  const el = document.getElementById("site-header");
  el.className = "site-header";
  el.innerHTML = `
    <div class="header-inner glass">
      <a class="brand" href="${isHome ? "#top" : ROOT + "index.html"}" aria-label="${esc(profile.name)} — home">
        <span class="brand-mark" aria-hidden="true">YB</span>
        <span class="brand-name">${esc(profile.name)}</span>
      </a>
      <nav class="main-nav" aria-label="Primary">
        <ul role="list">
          ${NAV.map((n) => `<li><a href="${sectionHref(n.id)}" data-nav="${n.id}">${n.label}</a></li>`).join("")}
        </ul>
      </nav>
      <div class="header-actions">
        ${socialLinks("social social-header")}
        <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="Open menu">${icons.menu}</button>
      </div>
    </div>
    <div class="mobile-menu glass" id="mobile-menu" hidden>
      <nav aria-label="Mobile">
        <ul role="list">
          ${NAV.map((n) => `<li><a href="${sectionHref(n.id)}" data-nav="${n.id}">${n.label}</a></li>`).join("")}
        </ul>
        <p class="mobile-sub">Portfolio</p>
        <ul role="list" class="mobile-cats">
          ${categories.map((c) => `<li><a href="${ROOT}portfolio/${c.slug}/">${c.title}</a></li>`).join("")}
        </ul>
      </nav>
      ${socialLinks("social")}
    </div>`;

  const toggle = el.querySelector(".menu-toggle");
  const menu = el.querySelector("#mobile-menu");
  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    toggle.innerHTML = open ? icons.close : icons.menu;
    menu.hidden = !open;
    document.body.classList.toggle("menu-open", open);
    if (open) menu.querySelector("a")?.focus();
  };
  toggle.addEventListener("click", () => setOpen(menu.hidden));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !menu.hidden) { setOpen(false); toggle.focus(); }
  });
  window.matchMedia("(min-width: 900px)").addEventListener("change", (e) => e.matches && setOpen(false));

  const onScroll = () => el.classList.toggle("is-scrolled", window.scrollY > 12);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

function renderFooter() {
  const el = document.getElementById("site-footer");
  el.className = "site-footer";
  const { contact } = profile;
  el.innerHTML = `
    <div class="container footer-inner">
      <div class="footer-brand">
        <span class="brand-mark" aria-hidden="true">YB</span>
        <div>
          <p class="footer-name">${esc(profile.name)}</p>
          <p class="footer-title">${esc(profile.title)} · ${esc(profile.location)}</p>
        </div>
      </div>
      <nav class="footer-nav" aria-label="Footer">
        <ul role="list">
          ${categories.map((c) => `<li><a href="${ROOT}portfolio/${c.slug}/">${c.title}</a></li>`).join("")}
          <li><a href="mailto:${contact.email}">${contact.email}</a></li>
        </ul>
      </nav>
      ${socialLinks("social")}
    </div>
    <div class="container footer-bottom">
      <p>© <span data-year></span> ${esc(profile.name)}. All videos remain hosted on their original platforms.</p>
      <a href="${isHome ? "#top" : ROOT + "index.html"}" class="text-link">Back to top ↑</a>
    </div>`;
  el.querySelector("[data-year]").textContent = new Date().getFullYear();
}

export function initReveal(scope = document) {
  const items = scope.querySelectorAll(".reveal:not(.is-in)");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) { items.forEach((i) => i.classList.add("is-in")); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
  items.forEach((i) => io.observe(i));
}

/** Highlight the nav item for the section in view (home page only). */
export function initScrollSpy() {
  if (!isHome || !("IntersectionObserver" in window)) return;
  const links = document.querySelectorAll("[data-nav]");
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const id = e.target.dataset.spy;
      links.forEach((l) => {
        const on = l.dataset.nav === id;
        l.classList.toggle("is-active", on);
        on ? l.setAttribute("aria-current", "true") : l.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("[data-spy]").forEach((s) => io.observe(s));
}

/** Check if a static file exists (for CV / portrait placeholders). */
export async function fileExists(path) {
  try {
    const res = await fetch(path, { method: "HEAD", cache: "no-store" });
    return res.ok;
  } catch { return false; }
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
    b.querySelector(".btn-label").textContent = "CV available soon";
  });
}

renderHeader();
renderFooter();
