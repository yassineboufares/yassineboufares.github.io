/**
 * Click-to-load video embeds for YouTube, Vimeo and Instagram.
 * Nothing from a third party loads until the visitor presses play
 * (except lightweight thumbnails). A failed embed never breaks layout.
 */
import { icons } from "./icons.js";
import { t, L } from "./i18n.js";

const PLATFORM_LABEL = { youtube: "YouTube", vimeo: "Vimeo", instagram: "Instagram" };
/** Site-relative paths (videos/posters hosted on this site) resolved from any page depth. */
const local = (path = "") => (/^(https?:|data:|\/)/.test(path) ? path : (document.body.dataset.root || "") + path);
export const isLocal = (p) => p.platform === "local";

export function youtubeId(url) {
  const m = url.match(/(?:youtu\.be\/|v=|\/embed\/|\/shorts\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}
export function vimeoId(url) {
  const m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  return m ? m[1] : null;
}
export function instagramCode(url) {
  const m = url.match(/instagram\.com\/(?:reel|reels|p|tv)\/([A-Za-z0-9_-]+)/);
  return m ? m[1] : null;
}

/** Derive player + thumbnail info for a project (overridable in data). */
export function resolve(project) {
  const { platform } = project;
  const src = project.cleanUrl || project.url;
  let embed = project.embedUrl || "";
  let thumb = project.thumbnail || "";
  if (platform === "youtube") {
    const id = youtubeId(src);
    embed ||= `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`;
    thumb ||= `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  } else if (platform === "vimeo") {
    const id = vimeoId(src);
    embed ||= `https://player.vimeo.com/video/${id}?autoplay=1&dnt=1&title=0&byline=0&portrait=0`;
  } else if (platform === "instagram") {
    const code = instagramCode(src);
    embed ||= `https://www.instagram.com/reel/${code}/embed/`;
  } else if (platform === "local") {
    embed = local(project.url);
    thumb = thumb ? local(thumb) : "";
  }
  return { embed, thumb, label: platform === "local" ? t("video.local") : PLATFORM_LABEL[platform] || platform };
}

const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** Instagram reels without a local `thumbnail` show their own cover via the live embed. */
export const isLiveReel = (p) => p.platform === "instagram" && !p.thumbnail;

/** Markup for one video card. Thumbnail always lives inside its own card. */
export function videoCard(project, index, { large = false } = {}) {
  const { thumb, label } = resolve(project);
  const title = L(project.title), desc = L(project.description);
  const vertical = project.platform === "instagram" || project.aspect === "9:16";
  const square = project.aspect === "1:1";
  const client = L(project.client);
  const live = isLiveReel(project);
  const num = String(index + 1).padStart(2, "0");
  const media = live
    ? `<div class="video-media is-live" data-platform="instagram" data-mask>
        <div class="embed-state embed-loading"><span class="spinner" aria-hidden="true"></span><span>${t("video.loadingReel")}</span></div>
        <span class="live-num" aria-hidden="true">${num}</span>
      </div>`
    : `<div class="video-media" data-platform="${project.platform}" data-mask>
        <button class="video-trigger" type="button" data-preview="${esc(t("video.preview"))}" aria-label="${esc(t("video.play", { title, platform: label }))}">
          ${thumb ? `<img class="video-thumb" src="${esc(thumb)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : ""}
          <span class="video-poster" aria-hidden="true">
            <span class="poster-platform">${icons[project.platform] || ""}</span>
            <span class="poster-num">${num}</span>
          </span>
          ${project.platform === "youtube" ? `<span class="hover-frames" aria-hidden="true"><i></i><i></i><i></i></span>` : ""}
          <span class="play-btn" aria-hidden="true">${icons.play}</span>
        </button>
      </div>`;
  return `
  <article class="video-card glass reveal ${vertical ? "is-vertical" : ""} ${square ? "is-square" : ""} ${large ? "is-large" : ""}" data-id="${esc(project.id)}">
    ${media}
    <div class="video-meta">
      <div>
        <p class="video-kicker"><span class="vk-num">${num}</span> ${label}${vertical && !isLocal(project) ? " · " + t("video.reel") : ""}</p>
        <h3 class="video-title">${esc(title)}</h3>
        ${client ? `<p class="video-client">${esc(client)}</p>` : ""}
        ${desc ? `<p class="video-desc">${esc(desc)}</p>` : ""}
      </div>
      ${isLocal(project) ? "" : `<a class="text-link" href="${esc(project.url)}" target="_blank" rel="noopener noreferrer">
        ${t(vertical ? "video.viewOn" : "video.watchOn", { platform: label })} ${icons.external}<span class="sr-only">${t("newtab")}</span>
      </a>`}
    </div>
  </article>`;
}

/** Wire up thumbnails + click-to-load for every card inside `root`. */
export function initEmbeds(root, projects) {
  const byId = Object.fromEntries(projects.map((p) => [p.id, p]));
  root.querySelectorAll(".video-card").forEach((card) => {
    const project = byId[card.dataset.id];
    if (!project) return;
    const media = card.querySelector(".video-media");
    if (isLiveReel(project)) { lazyLiveReel(media, project); return; }
    const img = card.querySelector(".video-thumb");
    if (img) {
      img.addEventListener("load", () => media.classList.add("has-thumb"));
      img.addEventListener("error", () => img.remove());
    }
    if (project.platform === "vimeo") lazyVimeoThumb(media, project);
    if (project.platform === "youtube") hoverFrames(media, project);
    card.querySelector(".video-trigger").addEventListener("click", () => load(media, project));
  });
}

const vimeoThumbObserver = "IntersectionObserver" in window
  ? new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        vimeoThumbObserver.unobserve(e.target);
        e.target._loadThumb?.();
      });
    }, { rootMargin: "300px" })
  : null;

/* Live Instagram cover: the official embed, cropped to its 9:16 media area,
   inserted only when the card approaches the viewport. */
const liveObserver = "IntersectionObserver" in window
  ? new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      liveObserver.unobserve(e.target);
      e.target._mount?.();
    }), { rootMargin: "400px 0px" })
  : null;

function lazyLiveReel(media, project, { decorative = false } = {}) {
  const { embed, label } = resolve(project);
  media._mount = () => {
    const frame = document.createElement("iframe");
    frame.src = embed;
    frame.title = `${L(project.title)} — ${label}`;
    frame.loading = "lazy";
    frame.setAttribute("scrolling", "no");
    frame.setAttribute("allow", "autoplay; encrypted-media; picture-in-picture; clipboard-write");
    frame.setAttribute("allowfullscreen", "");
    frame.className = "live-frame";
    if (decorative) { frame.tabIndex = -1; frame.setAttribute("aria-hidden", "true"); }
    const timeout = setTimeout(() => !media.classList.contains("is-ready") && fail(media, project), 20000);
    frame.addEventListener("load", () => {
      clearTimeout(timeout);
      media.classList.add("is-ready");
      media.querySelector(".embed-loading")?.remove();
    });
    media.append(frame);
  };
  liveObserver ? liveObserver.observe(media) : media._mount();
}

/* YouTube hover preview: cycle through the video's own auto-generated frames. */
function hoverFrames(media, project) {
  const id = youtubeId(project.cleanUrl || project.url);
  const holder = media.querySelector(".hover-frames");
  if (!id || !holder || !window.matchMedia("(hover: hover)").matches) return;
  let timer = null, loaded = false, i = 0;
  const frames = holder.querySelectorAll("i");
  const start = () => {
    if (media.classList.contains("is-playing")) return;
    if (!loaded) {
      frames.forEach((f, k) => {
        const im = new Image();
        im.onload = () => { f.style.backgroundImage = `url("${im.src}")`; f.classList.add("ok"); };
        im.src = `https://i.ytimg.com/vi/${id}/hq${k + 1}.jpg`;
      });
      loaded = true;
    }
    media.classList.add("is-previewing");
    const step = () => { frames.forEach((f, k) => f.classList.toggle("on", k === i % 3)); i++; };
    step();
    timer = setInterval(step, 700);
  };
  const stop = () => { clearInterval(timer); media.classList.remove("is-previewing"); frames.forEach((f) => f.classList.remove("on")); };
  const trigger = media.querySelector(".video-trigger");
  trigger.addEventListener("pointerenter", start);
  trigger.addEventListener("pointerleave", stop);
  trigger.addEventListener("click", stop);
}

function lazyVimeoThumb(media, project) {
  media._loadThumb = async () => {
    try {
      const url = project.cleanUrl || project.url.split("?")[0];
      const res = await fetch(`https://vimeo.com/api/oembed.json?width=960&url=${encodeURIComponent(url)}`);
      if (!res.ok) return;
      const data = await res.json();
      if (!data.thumbnail_url || media.classList.contains("is-playing")) return;
      const img = new Image();
      img.className = "video-thumb";
      img.alt = "";
      img.decoding = "async";
      img.src = data.thumbnail_url.replace(/_\d+x\d+/, "_960x540");
      img.onload = () => media.classList.add("has-thumb");
      media.querySelector(".video-trigger")?.prepend(img);
    } catch { /* keep the designed poster */ }
  };
  vimeoThumbObserver ? vimeoThumbObserver.observe(media) : media._loadThumb();
}

/** Play a video hosted on the site in the browser's own player; only one plays at a time. */
function loadLocal(media, project) {
  const { embed, thumb } = resolve(project);
  media.classList.add("is-playing");
  media.innerHTML = `<video class="local-video" src="${esc(embed)}" ${thumb ? `poster="${esc(thumb)}"` : ""} controls playsinline preload="metadata" aria-label="${esc(L(project.title))}"></video>`;
  const video = media.querySelector("video");
  video.addEventListener("play", () => document.querySelectorAll("video.local-video").forEach((v) => v !== video && v.pause()));
  video.addEventListener("error", () => fail(media, project));
  video.play().catch(() => { /* autoplay blocked: the controls stay visible */ });
  video.focus({ preventScroll: true });
}

function load(media, project) {
  if (isLocal(project)) return loadLocal(media, project);
  const { embed, label } = resolve(project);
  media.classList.add("is-playing", "is-loading");
  media.innerHTML = `
    <div class="embed-state embed-loading" role="status"><span class="spinner" aria-hidden="true"></span><span>${t("video.loading", { platform: label })}</span></div>
    <iframe src="${embed}" title="${esc(L(project.title))} — ${label}"
      allow="autoplay; fullscreen; picture-in-picture; encrypted-media; clipboard-write"
      allowfullscreen loading="eager" referrerpolicy="strict-origin-when-cross-origin"
      ${project.platform === "instagram" ? 'scrolling="no"' : ""}></iframe>`;
  const iframe = media.querySelector("iframe");
  const timeout = setTimeout(() => fail(media, project), 15000);
  iframe.addEventListener("load", () => {
    clearTimeout(timeout);
    media.classList.remove("is-loading");
    media.querySelector(".embed-loading")?.remove();
  });
  iframe.addEventListener("error", () => { clearTimeout(timeout); fail(media, project); });
  iframe.focus({ preventScroll: true });
}

function fail(media, project) {
  const { label } = resolve(project);
  media.classList.remove("is-loading");
  media.classList.add("is-error");
  media.innerHTML = `
    <div class="embed-state embed-error" role="alert">
      ${icons.alert}
      <p>${isLocal(project) ? t("video.errorLocal") : t("video.error", { platform: label })}</p>
      ${isLocal(project) ? "" : `<a class="btn btn-ghost btn-sm" href="${esc(project.url)}" target="_blank" rel="noopener noreferrer">${t("video.openOn", { platform: label })} ${icons.external}</a>`}
    </div>`;
}

/**
 * Cover image URL for a project (used by the Portfolio category cards).
 * YouTube → its HD thumbnail, Vimeo → its oEmbed thumbnail, local → its poster.
 * Resolves to "" when none is available (the card then keeps its designed backdrop).
 */
export async function coverUrl(project) {
  if (!project) return "";
  if (project.thumbnail) return local(project.thumbnail);
  const src = project.cleanUrl || project.url;
  if (project.platform === "youtube") return `https://i.ytimg.com/vi/${youtubeId(src)}/maxresdefault.jpg`;
  if (project.platform === "vimeo") {
    try {
      const res = await fetch(`https://vimeo.com/api/oembed.json?width=1280&url=${encodeURIComponent(src.split("?")[0])}`);
      if (!res.ok) return "";
      const data = await res.json();
      return (data.thumbnail_url || "").replace(/_\d+x\d+/, "_1280x720");
    } catch { return ""; }
  }
  return "";
}

/** Mount the live Instagram cover of a reel into `media` when it nears the viewport. */
export function liveReelCover(media, project) { lazyLiveReel(media, project, { decorative: true }); }
