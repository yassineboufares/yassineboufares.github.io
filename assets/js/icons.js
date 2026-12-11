// Minimal inline SVG icon set (stroke icons, 24×24). No external dependency.
const p = (d) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${d}</svg>`;

export const icons = {
  instagram: p('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none"/>'),
  vimeo: p('<path d="M3 8.5c1.6-1.4 3.1-3 4.4-3 1.6 0 1.9 2.6 2.6 6 .6 2.6 1 4 1.7 4 .8 0 2.6-2.8 3.7-5 .9-1.8.3-3.2-1.3-2.4.9-3 3.1-4.4 5.3-4.1 1.9.3 2.1 2.6 1.4 4.6-1.3 3.7-5.6 9.7-8.4 9.9-2.6.2-3.3-3.6-4.3-7.6-.6-2.4-1-3.2-1.9-2.4L3 8.5Z"/>'),
  youtube: p('<rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="m10 9 5 3-5 3V9Z" fill="currentColor"/>'),
  mail: p('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>'),
  phone: p('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>'),
  call: p('<path d="M5 4h3.5l1.5 4-2 1.5a11 11 0 0 0 6.5 6.5l1.5-2 4 1.5V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/>'),
  whatsapp: p('<path d="M4 20.5 5.3 16A8.5 8.5 0 1 1 8.4 19l-4.4 1.5Z"/><path d="M9 8.5c0 3 2.5 6 6 6.5l1-1.3-1.8-1-.9.8c-1-.4-2-1.4-2.4-2.4l.8-.9-1-1.8L9.4 8.5"/>'),
  user: p('<circle cx="12" cy="8" r="4"/><path d="M4 20.5c1.3-3.6 4.4-5.5 8-5.5s6.7 1.9 8 5.5"/>'),
  pulse: p('<path d="M3 12h4l2-5 4 10 2-5h6"/>'),
  shapes: p('<circle cx="7.5" cy="7.5" r="4"/><rect x="13" y="13" width="8" height="8" rx="1.5"/><path d="M17 3.5 21 10h-8l4-6.5Z"/>'),
  megaphone: p('<path d="M3 10v4h3l7 4V6L6 10H3Z"/><path d="M17 9a4 4 0 0 1 0 6M19.5 6.5a7.5 7.5 0 0 1 0 11"/>'),
  book: p('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5"/>'),
  play: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor"/></svg>',
  arrow: p('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  external: p('<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>'),
  download: p('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),
  menu: p('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  close: p('<path d="M6 6l12 12M18 6 6 18"/>'),
  pin: p('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  quote: '<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" focusable="false"><path d="M6 23c0-6 2.5-10.5 8-13l1 2c-3 1.6-4.5 3.8-4.8 6.2H14V25H6v-2Zm12 0c0-6 2.5-10.5 8-13l1 2c-3 1.6-4.5 3.8-4.8 6.2H26V25h-8v-2Z" fill="currentColor"/></svg>',
  behance: p('<path d="M3 6.5h4.6a2.4 2.4 0 0 1 0 4.8H3V6.5Zm0 4.8h5.2a2.6 2.6 0 0 1 0 5.2H3v-5.2Z"/><path d="M14 14h7a3.5 3.5 0 1 0-1.1 2.6M15 7.5h5"/>'),
  alert: p('<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.01"/>'),
};
