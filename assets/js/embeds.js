/**
 * Click-to-load video embeds for YouTube, Vimeo and Instagram.
 * Nothing from a third party loads until the visitor presses play
 * (except lightweight thumbnails). A failed embed never breaks layout.
 */
import { icons } from "./icons.js";

const PLATFORM_LABEL = { youtube: "YouTube", vimeo: "Vimeo", instagram: "Instagram" };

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
  }
  return { embed, thumb, label: PLATFORM_LABEL[platform] || platform };
}

const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** Markup for one video card. */
export function videoCard(project, index, { large = false } = {}) {
  const { thumb, label } = resolve(project);
  const vertical = project.platform === "instagram";
  const num = String(index + 1).padStart(2, "0");
  return `
  <article class="video-card glass reveal ${vertical ? "is-vertical" : ""} ${large ? "is-large" : ""}" data-id="${esc(project.id)}">
    <div class="video-media" data-platform="${project.platform}">
      <button class="video-trigger" type="button" aria-label="Play ${esc(project.title)} (${label} player)">
        ${thumb ? `<img class="video-thumb" src="${esc(thumb)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : ""}
        <span class="video-poster" aria-hidden="true">
          <span class="poster-platform">${icons[project.platform] || ""}</span>
          <span class="poster-num">${num}</span>
        </span>
        <span class="play-btn" aria-hidden="true">${icons.play}</span>
      </button>
    </div>
    <div class="video-meta">
      <div>
        <p class="video-kicker">${label}${vertical ? " · Reel" : ""}</p>
        <h3 class="video-title">${esc(project.title)}</h3>
        ${project.description ? `<p class="video-desc">${esc(project.description)}</p>` : ""}
      </div>
      <a class="text-link" href="${esc(project.url)}" target="_blank" rel="noopener noreferrer">
        ${vertical ? "View" : "Watch"} on ${label} ${icons.external}<span class="sr-only"> (opens in a new tab)</span>
      </a>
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
    const img = card.querySelector(".video-thumb");
    if (img) {
      img.addEventListener("load", () => media.classList.add("has-thumb"));
      img.addEventListener("error", () => img.remove());
    }
    if (project.platform === "vimeo") lazyVimeoThumb(media, project);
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

function load(media, project) {
  const { embed, label } = resolve(project);
  media.classList.add("is-playing", "is-loading");
  media.innerHTML = `
    <div class="embed-state embed-loading" role="status"><span class="spinner" aria-hidden="true"></span><span>Loading ${label} player…</span></div>
    <iframe src="${embed}" title="${esc(project.title)} — ${label} video player"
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
      <p>The ${label} player couldn’t load here.</p>
      <a class="btn btn-ghost btn-sm" href="${esc(project.url)}" target="_blank" rel="noopener noreferrer">Open on ${label} ${icons.external}</a>
    </div>`;
}
