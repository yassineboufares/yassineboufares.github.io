/**
 * On-site project view for Graphic Design work.
 * A full-screen <dialog> that scrolls vertically through every design, in order, at its
 * original aspect ratio. Each design is revealed as it scrolls into view; a progress bar and
 * counter follow the scroll. No arrows to click. Deep link: #project/<id>[/<n>].
 * Visitors stay on the portfolio; the original Behance project is an optional link.
 */
import { design } from "../../data/skills.js";
import { icons } from "./icons.js";
import { asset, esc } from "./site.js";
import { t, L } from "./i18n.js";
import { reduceMotion, hasGsap } from "./motion.js";

const ROUTE = /^#project\/([\w-]+)(?:\/(\d+))?$/;
let state = null; // { project, dialog, opener, pushed, io }

const pad = (n) => String(n).padStart(2, "0");
const altFor = (p, i) => t("pv.imageAlt", { project: p.project, n: i + 1, total: p.images.length });
const animate = hasGsap; // reveals run at both motion levels (gentle = fade only)

function viewHTML(p) {
  const [w, h] = p.size || [600, 710];
  const behance = (cls) => `<a class="btn btn-glass btn-sm ${cls}" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${icons.behance}<span class="btn-label">${t("pv.behance")}</span><span class="sr-only">${t("newtab")}</span></a>`;
  return `
  <dialog class="project-view" aria-labelledby="pv-title" data-id="${esc(p.id)}">
    <div class="pv-scroll" data-scroll tabindex="-1">
      <header class="pv-bar">
        <button class="pv-back" type="button" data-close>${icons.arrow}<span>${t("pv.back")}</span></button>
        <p class="pv-bar-title" aria-hidden="true">${esc(p.project)}</p>
        <div class="pv-tools">
          <p class="pv-counter" aria-hidden="true"><b data-current>01</b> / ${pad(p.images.length)}</p>
          ${behance("pv-behance")}
          <button class="pv-close" type="button" data-close aria-label="${t("pv.close")}">${icons.close}</button>
        </div>
        <span class="pv-progress" aria-hidden="true"><span data-progress></span></span>
      </header>
      <div class="pv-intro">
        <p class="pv-meta">${esc(L(p.category))} · ${esc(p.year)}</p>
        <h2 id="pv-title">${esc(p.project)}</h2>
        <p class="pv-desc">${esc(L(p.description))}</p>
        <p class="pv-count">${t("work.designCount", { n: p.images.length })} · ${t("pv.scrollHint")}</p>
      </div>
      <ol class="pv-stack" role="list" aria-label="${t("pv.thumbs")}">
        ${p.images.map((src, i) => `
        <li class="pv-item" data-n="${i + 1}">
          <figure class="pv-frame">
            <img src="${asset(src)}" alt="${esc(altFor(p, i))}" width="${w}" height="${h}" ${i < 2 ? "" : `loading="lazy"`} decoding="async">
          </figure>
          <span class="pv-num" aria-hidden="true">${pad(i + 1)}</span>
        </li>`).join("")}
      </ol>
      <footer class="pv-end">
        <p>${t("pv.end")}</p>
        <div class="pv-end-actions">
          <button class="btn btn-primary" type="button" data-close>${icons.arrow}<span class="btn-label">${t("pv.back")}</span></button>
          ${behance("")}
        </div>
      </footer>
    </div>
  </dialog>`;
}

/** Reveal each design as it enters the view; keep counter, progress and URL in sync. */
function wire(dialog, p) {
  const scroller = dialog.querySelector("[data-scroll]");
  const items = [...dialog.querySelectorAll(".pv-item")];
  const current = dialog.querySelector("[data-current]");
  const bar = dialog.querySelector("[data-progress]");

  if (animate) {
    items.forEach((li) => li.classList.add("is-pending"));
  }
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    const li = e.target;
    li.classList.remove("is-pending");
    if (!animate) return;
    const frame = li.querySelector(".pv-frame"), img = li.querySelector("img"), num = li.querySelector(".pv-num");
    const ease = "cubic-bezier(.16,1,.3,1)";
    if (reduceMotion) {
      frame.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, easing: ease });
    } else {
      frame.animate([{ clipPath: "inset(12% 6% 12% 6% round 26px)", opacity: 0.3, transform: "translateY(60px)" },
                     { clipPath: "inset(0% 0% 0% 0% round 18px)", opacity: 1, transform: "none" }], { duration: 1100, easing: ease });
      img.animate([{ transform: "scale(1.15)" }, { transform: "scale(1)" }], { duration: 1500, easing: ease });
    }
    num?.animate([{ opacity: 0, transform: `translateY(${reduceMotion ? 6 : 24}px)` }, { opacity: 1, transform: "none" }], { duration: 800, delay: 200, easing: ease, fill: "backwards" });
  }), { root: scroller, rootMargin: "0px 0px -12% 0px", threshold: 0.08 });
  items.forEach((li) => io.observe(li));

  let lastN = 0;
  const onScroll = () => {
    const max = scroller.scrollHeight - scroller.clientHeight;
    bar.style.transform = `scaleX(${max > 0 ? scroller.scrollTop / max : 0})`;
    // the design crossing the middle of the screen is the "current" one
    const mid = scroller.getBoundingClientRect().top + scroller.clientHeight / 2;
    let n = 1;
    for (const li of items) { if (li.getBoundingClientRect().top <= mid) n = Number(li.dataset.n); else break; }
    if (n !== lastN) {
      lastN = n;
      current.textContent = pad(n);
      if (ROUTE.test(location.hash)) history.replaceState(history.state, "", `#project/${p.id}/${n}`);
    }
  };
  scroller.addEventListener("scroll", onScroll, { passive: true });
  return { io, onScroll, scroller, items };
}

export function openProject(id, opener = null, { index = 0, push = true } = {}) {
  const project = design.find((d) => d.id === id);
  if (!project) return;
  if (state) close({ fromHistory: true });
  document.body.insertAdjacentHTML("beforeend", viewHTML(project));
  const dialog = document.body.lastElementChild;
  state = { project, dialog, opener, pushed: false };
  if (push) { history.pushState({ project: id }, "", `#project/${id}/${index + 1}`); state.pushed = true; }

  dialog.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) close(); });
  dialog.addEventListener("cancel", (e) => { e.preventDefault(); close(); });

  document.documentElement.classList.add("pv-open");
  dialog.showModal();
  const w = wire(dialog, project);
  state.io = w.io;
  // deep link to a given design
  const n = Math.min(Math.max(index, 0), project.images.length - 1);
  if (n > 0) w.items[n].scrollIntoView({ block: "start" });
  w.onScroll();
  requestAnimationFrame(() => dialog.classList.add("is-open"));
  w.scroller.focus({ preventScroll: true }); // arrow keys / Page Down scroll the designs
}

function close({ fromHistory = false } = {}) {
  if (!state) return;
  const { dialog, opener, pushed, io } = state;
  state = null;
  io?.disconnect();
  document.documentElement.classList.remove("pv-open");
  dialog.classList.remove("is-open");
  dialog.classList.add("is-closing");
  const done = () => {
    dialog.close(); dialog.remove();
    // focus goes back to the card that opened the project (the modal must be closed first)
    const back = opener && document.contains(opener) ? opener : document.querySelector(`[data-project="${dialog.dataset.id || ""}"]`);
    back?.focus?.({ preventScroll: true });
  };
  if (reduceMotion) done(); else setTimeout(done, 320);
  if (!fromHistory && pushed && ROUTE.test(location.hash)) history.back();
  else if (!fromHistory && ROUTE.test(location.hash)) history.replaceState(null, "", "#work");
}

/** Open a project from the URL (#project/<id>/<n>) and keep the view in sync with Back/Forward. */
export function initProjectRoute() {
  const sync = () => {
    const m = location.hash.match(ROUTE);
    if (m && !state) {
      document.getElementById("work")?.scrollIntoView({ block: "start" });
      openProject(m[1], document.querySelector(`[data-project="${m[1]}"]`), { index: (Number(m[2]) || 1) - 1, push: false });
    } else if (!m && state) close({ fromHistory: true });
  };
  window.addEventListener("popstate", sync);
  sync();
}
