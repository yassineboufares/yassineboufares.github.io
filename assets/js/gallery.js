/**
 * On-site project view for Graphic Design work.
 * Opens a full-screen <dialog> with a large image stage, previous/next, thumbnails,
 * keyboard (← → Home End Esc) and swipe navigation. Deep link: #project/<id>[/<n>].
 * Visitors stay on the portfolio; the original Behance project is an optional link.
 */
import { design } from "../../data/skills.js";
import { icons } from "./icons.js";
import { asset, esc } from "./site.js";
import { t, L } from "./i18n.js";
import { reduceMotion } from "./motion.js";

const ROUTE = /^#project\/([\w-]+)(?:\/(\d+))?$/;
let state = null; // { project, index, dialog, opener, pushed }

const pad = (n) => String(n).padStart(2, "0");
const altFor = (p, i) => t("pv.imageAlt", { project: p.project, n: i + 1, total: p.images.length });

function viewHTML(p) {
  return `
  <dialog class="project-view" aria-labelledby="pv-title">
    <div class="pv-shell">
      <header class="pv-head">
        <button class="pv-back" type="button" data-close>${icons.arrow}<span>${t("pv.back")}</span></button>
        <div class="pv-heading">
          <p class="pv-meta">${esc(L(p.category))} · ${esc(p.year)}</p>
          <h2 id="pv-title">${esc(p.project)}</h2>
        </div>
        <div class="pv-tools">
          <p class="pv-counter" aria-live="polite"><b data-current>01</b> / ${pad(p.images.length)}</p>
          <a class="btn btn-glass btn-sm pv-behance" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${icons.behance}<span class="btn-label">${t("pv.behance")}</span><span class="sr-only">${t("newtab")}</span></a>
          <button class="pv-close" type="button" data-close aria-label="${t("pv.close")}">${icons.close}</button>
        </div>
      </header>
      <div class="pv-stage" data-stage>
        <button class="pv-nav pv-prev" type="button" data-step="-1" aria-label="${t("pv.prev")}">${icons.arrow}</button>
        <figure class="pv-figure" data-figure></figure>
        <button class="pv-nav pv-next" type="button" data-step="1" aria-label="${t("pv.next")}">${icons.arrow}</button>
      </div>
      <div class="pv-foot">
        <p class="pv-desc">${esc(L(p.description))}</p>
        <ol class="pv-thumbs" aria-label="${t("pv.thumbs")}">
          ${p.images.map((src, i) => `<li><button type="button" data-go="${i}" aria-label="${esc(altFor(p, i))}"><img src="${asset(src)}" alt="" loading="lazy" decoding="async"></button></li>`).join("")}
        </ol>
      </div>
    </div>
  </dialog>`;
}

function show(index, dir = 0) {
  const { project: p, dialog } = state;
  const n = p.images.length;
  index = (index + n) % n;
  state.index = index;
  const fig = dialog.querySelector("[data-figure]");
  const img = new Image();
  img.src = asset(p.images[index]);
  img.alt = altFor(p, index);
  img.width = p.size?.[0] || 600; img.height = p.size?.[1] || 710;
  img.decoding = "async";
  const old = fig.querySelector("img:not(.is-leaving)");
  fig.append(img);
  if (old) {
    old.classList.add("is-leaving");
    if (reduceMotion) old.remove();
    else {
      const dx = (document.documentElement.dir === "rtl" ? -1 : 1) * dir * 60;
      old.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: `translateX(${-dx}px) scale(.97)` }], { duration: 380, easing: "cubic-bezier(.16,1,.3,1)" }).onfinish = () => old.remove();
      img.animate([{ opacity: 0, transform: `translateX(${dx}px) scale(.97)` }, { opacity: 1, transform: "none" }], { duration: 520, easing: "cubic-bezier(.16,1,.3,1)" });
    }
  }
  dialog.querySelector("[data-current]").textContent = pad(index + 1);
  dialog.querySelectorAll("[data-go]").forEach((b, i) => {
    const on = i === index;
    b.classList.toggle("is-active", on);
    on ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current");
    if (on) b.scrollIntoView({ block: "nearest", inline: "center", behavior: reduceMotion ? "auto" : "smooth" });
  });
  // preload neighbours
  [index + 1, index - 1].forEach((i) => { const pre = new Image(); pre.src = asset(p.images[(i + n) % n]); });
  if (ROUTE.test(location.hash)) history.replaceState(history.state, "", `#project/${p.id}/${index + 1}`);
}

export function openProject(id, opener = null, { index = 0, push = true } = {}) {
  const project = design.find((d) => d.id === id);
  if (!project) return;
  if (state) close({ fromHistory: true });
  document.body.insertAdjacentHTML("beforeend", viewHTML(project));
  const dialog = document.body.lastElementChild;
  state = { project, index: 0, dialog, opener, pushed: false };
  if (push) { history.pushState({ project: id }, "", `#project/${id}/${index + 1}`); state.pushed = true; }

  dialog.addEventListener("click", (e) => {
    const step = e.target.closest("[data-step]"), go = e.target.closest("[data-go]");
    if (e.target.closest("[data-close]")) return close();
    if (step) show(state.index + Number(step.dataset.step), Number(step.dataset.step));
    else if (go) { const i = Number(go.dataset.go); show(i, Math.sign(i - state.index)); }
  });
  dialog.addEventListener("cancel", (e) => { e.preventDefault(); close(); });
  dialog.addEventListener("keydown", (e) => {
    const rtl = document.documentElement.dir === "rtl";
    const map = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 };
    if (e.key in map && !e.target.closest("input, textarea")) { e.preventDefault(); show(state.index + map[e.key], map[e.key]); }
    else if (e.key === "Home") { e.preventDefault(); show(0, -1); }
    else if (e.key === "End") { e.preventDefault(); show(project.images.length - 1, 1); }
  });
  // swipe
  const stage = dialog.querySelector("[data-stage]");
  let x0 = null;
  stage.addEventListener("pointerdown", (e) => { if (!e.target.closest("button")) x0 = e.clientX; });
  stage.addEventListener("pointerup", (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) < 40) return;
    const rtl = document.documentElement.dir === "rtl";
    const step = (dx < 0 ? 1 : -1) * (rtl ? -1 : 1);
    show(state.index + step, step);
  });
  stage.addEventListener("pointercancel", () => (x0 = null));

  document.documentElement.classList.add("pv-open");
  dialog.showModal();
  show(Math.min(Math.max(index, 0), project.images.length - 1));
  requestAnimationFrame(() => dialog.classList.add("is-open"));
  dialog.querySelector(".pv-close").focus();
}

function close({ fromHistory = false } = {}) {
  if (!state) return;
  const { dialog, opener, pushed } = state;
  state = null;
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
