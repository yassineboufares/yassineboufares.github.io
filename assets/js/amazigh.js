/**
 * Amazigh-inspired geometric glyph system.
 * Original line drawings inspired by Tifinagh shapes (ⵣ yaz, ⵙ yas, ⵅ, ⵜ, ⵔ)
 * and rug geometry (rhombus, zigzag). Used sparingly as the site's visual signature.
 * All glyphs are drawn on a 48×48 grid with strokes, so they can "draw on" with motion.
 */
export const glyphPaths = {
  // ⵣ — yaz: vertical stem with two opposing arcs
  yaz: "M24 6v36M10 8c0 7 6 11 14 11s14-4 14-11M10 40c0-7 6-11 14-11s14 4 14 11",
  // ⵙ — yas: circle with centre dot
  yas: "M24 8a16 16 0 1 1 0 32a16 16 0 1 1 0-32M24 22.5a1.5 1.5 0 1 1 0 3a1.5 1.5 0 1 1 0-3",
  // ⵔ — circle
  ring: "M24 10a14 14 0 1 1 0 28a14 14 0 1 1 0-28",
  // rhombus with inner rhombus (rug motif)
  rhombus: "M24 4l20 20-20 20L4 24ZM24 15l9 9-9 9-9-9Z",
  // ⵅ — cross diagonal
  ex: "M10 10l28 28M38 10L10 38",
  // ⵜ — plus
  tee: "M24 8v32M8 24h32",
  // zigzag band
  zigzag: "M4 30l8-12 8 12 8-12 8 12 8-12",
  // ⵎ-like arch
  arch: "M10 40V22a14 14 0 0 1 28 0v18",
  // triangle with dot
  tri: "M24 8l17 30H7ZM24 27a1.5 1.5 0 1 1 0 3a1.5 1.5 0 1 1 0-3",
};

/** Inline SVG for one glyph. */
export function glyph(name, { size = 48, cls = "", stroke = 1.6 } = {}) {
  return `<svg class="tz-glyph ${cls}" viewBox="0 0 48 48" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path pathLength="1" d="${glyphPaths[name]}"/></svg>`;
}

/** Section divider: line — rhombus — yaz — rhombus — line. */
export function dividerMarkup() {
  return `
    <span class="tz-line tz-line-l"></span>
    <svg class="tz-mark" viewBox="0 0 120 24" width="120" height="24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
      <path pathLength="1" d="M18 12l6-6 6 6-6 6Z"/>
      <path pathLength="1" class="tz-mark-core" d="M60 2v20M51 3c0 4 4 6 9 6s9-2 9-6M51 21c0-4 4-6 9-6s9 2 9 6"/>
      <path pathLength="1" d="M90 12l6-6 6 6-6 6Z"/>
      <circle cx="40" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="80" cy="12" r="1.4" fill="currentColor" stroke="none"/>
    </svg>
    <span class="tz-line tz-line-r"></span>`;
}

export function initDividers(scope = document) {
  scope.querySelectorAll(".tz-divider:not([data-ready])").forEach((el) => {
    el.innerHTML = dividerMarkup();
    el.setAttribute("aria-hidden", "true");
    el.dataset.ready = "1";
  });
}
