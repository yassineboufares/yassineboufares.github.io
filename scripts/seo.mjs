/**
 * SEO pages (`npm run seo`). index.html is the English source page.
 * This script writes, from data/profile.js and data/services.js:
 *   - the <!-- seo --> head block (title, meta, Open Graph, hreflang, JSON-LD)
 *   - the <!-- noscript --> fallback text that crawlers without JS read
 * into index.html (EN), fr/index.html (FR) and ar/index.html (AR).
 * fr/ and ar/ are generated copies: edit index.html, then run `npm run seo`.
 * `npm run check` fails if the generated pages are out of date.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const { profile } = await import(pathToFileURL(join(root, "data/profile.js")).href);
const { services } = await import(pathToFileURL(join(root, "data/services.js")).href);

export const SITE = "https://yassineboufares.github.io/";
export const PAGES = { en: "", fr: "fr/", ar: "ar/" };
const OG_LOCALE = { en: "en_GB", fr: "fr_FR", ar: "ar_MA" };

const META = {
  en: {
    title: "Yassine Boufares — Video Editor & Motion Designer in Agadir, Morocco",
    desc: "Yassine Boufares, video editor and motion graphics designer based in Agadir, Morocco, working on-site or remotely. 4 years of experience and 2,000+ videos: reels, YouTube, 2D motion graphics, ads and medical content.",
    alt: "Yassine Boufares, video editor and motion designer in Agadir, Morocco",
    remote: "Available in Agadir or remotely as a video editor and motion designer for clients in Morocco and abroad.",
    services: "Services", contact: "Contact", portfolio: "Watch my work on",
  },
  fr: {
    title: "Yassine Boufares — Monteur vidéo & Motion Designer à Agadir, Maroc",
    desc: "Yassine Boufares, monteur vidéo (video editor) et motion designer basé à Agadir, au Maroc, disponible sur site ou à distance. 4 ans d’expérience et plus de 2 000 vidéos : reels, YouTube, motion design 2D, publicité et contenu médical.",
    alt: "Yassine Boufares, monteur vidéo et motion designer à Agadir, Maroc",
    remote: "Monteur vidéo et motion designer disponible à Agadir ou à distance, au Maroc et à l’étranger.",
    services: "Services", contact: "Contact", portfolio: "Voir mes vidéos sur",
  },
  ar: {
    title: "ياسين بوفارس — مونتير فيديو ومصمم موشن جرافيك في أكادير، المغرب",
    desc: "ياسين بوفارس، مونتير فيديو (Video Editor) ومصمم موشن جرافيك (Motion Designer) في أكادير، المغرب، متاح حضوريًا أو عن بُعد. خبرة 4 سنوات وأكثر من 2000 فيديو: ريلز، يوتيوب، موشن جرافيك، إعلانات ومحتوى طبي.",
    alt: "ياسين بوفارس، مونتير فيديو ومصمم موشن جرافيك في أكادير، المغرب",
    remote: "متاح كمونتير فيديو ومصمم موشن جرافيك في أكادير أو عن بُعد لعملاء في المغرب وخارجه.",
    services: "الخدمات", contact: "تواصل", portfolio: "شاهد أعمالي على",
  },
};

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const L = (v, l) => (v && typeof v === "object" ? v[l] ?? v.en : v);

function jsonLd(l) {
  const m = META[l], url = SITE + PAGES[l];
  const person = {
    "@type": "Person", "@id": SITE + "#person",
    name: profile.name, alternateName: ["Yassine Bou", profile.nameAr],
    givenName: profile.firstName, familyName: profile.lastName,
    jobTitle: [L(profile.title, l), "Video Editor", "Motion Designer"],
    description: m.desc, url: SITE,
    image: SITE + "assets/img/portrait-cut-1000.webp",
    email: "mailto:" + profile.contact.email, telephone: profile.contact.phoneHref.replace("tel:", ""),
    address: { "@type": "PostalAddress", addressLocality: "Agadir", addressRegion: "Souss-Massa", addressCountry: "MA" },
    homeLocation: { "@type": "Place", name: "Agadir, Morocco" },
    knowsAbout: ["Video editing", "Motion graphics", "Motion design", "2D animation", "YouTube video editing", "Reels editing", "Adobe Premiere Pro", "Adobe After Effects", "DaVinci Resolve"],
    knowsLanguage: ["ber", "ar", "en", "fr"],
    sameAs: profile.social.map((s) => s.url.split("?")[0]),
  };
  const service = {
    "@type": "ProfessionalService", "@id": SITE + "#service",
    name: `${profile.name} — ${L(profile.title, l)}`,
    description: m.desc, url, image: SITE + "assets/img/og-image.png",
    email: profile.contact.email, telephone: person.telephone,
    address: person.address, founder: { "@id": person["@id"] },
    areaServed: [
      { "@type": "City", name: "Agadir" },
      { "@type": "Country", name: "Morocco" },
      "Worldwide (remote)",
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog", name: m.services,
      itemListElement: services.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: L(s.title, l), description: L(s.text, l) } })),
    },
  };
  const website = { "@type": "WebSite", "@id": SITE + "#website", url: SITE, name: profile.name, inLanguage: ["en", "fr", "ar"], publisher: { "@id": person["@id"] } };
  const page = { "@type": "ProfilePage", "@id": url + "#webpage", url, name: m.title, description: m.desc, inLanguage: l, isPartOf: { "@id": website["@id"] }, about: { "@id": person["@id"] }, mainEntity: { "@id": person["@id"] } };
  return JSON.stringify({ "@context": "https://schema.org", "@graph": [person, service, website, page] }).replace(/</g, "\\u003c");
}

function seoBlock(l) {
  const m = META[l], url = SITE + PAGES[l], img = SITE + "assets/img/og-image.png";
  const alts = Object.entries(OG_LOCALE).filter(([k]) => k !== l).map(([, v]) => `<meta property="og:locale:alternate" content="${v}">`).join("\n");
  return `<!-- seo:start (generated by scripts/seo.mjs — edit there) -->
<title>${esc(m.title)}</title>
<meta name="description" content="${esc(m.desc)}">
<meta name="author" content="${esc(profile.name)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="${url}">
${Object.entries(PAGES).map(([k, p]) => `<link rel="alternate" hreflang="${k}" href="${SITE + p}">`).join("\n")}
<link rel="alternate" hreflang="x-default" href="${SITE}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(profile.name)}">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(m.title)}">
<meta property="og:description" content="${esc(m.desc)}">
<meta property="og:image" content="${img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(m.alt)}">
<meta property="og:locale" content="${OG_LOCALE[l]}">
${alts}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(m.title)}">
<meta name="twitter:description" content="${esc(m.desc)}">
<meta name="twitter:image" content="${img}">
<meta name="twitter:image:alt" content="${esc(m.alt)}">
<script type="application/ld+json">${jsonLd(l)}</script>
<!-- seo:end -->`;
}

function noscriptBlock(l) {
  const m = META[l];
  const social = profile.social.map((s) => `<a href="${esc(s.url)}">${esc(s.label)}</a>`).join(", ");
  return `<!-- noscript:start -->
<noscript><div class="container noscript glass">
<h1>${esc(l === "ar" ? profile.nameAr + " — " + profile.name : profile.name)}</h1>
<p><strong>${esc(L(profile.title, l))}</strong> · ${esc(L(profile.location, l))}</p>
<p>${esc(L(profile.summary, l))}</p>
<p>${esc(m.remote)}</p>
<h2>${esc(m.services)}</h2>
<ul>${services.map((s) => `<li><strong>${esc(L(s.title, l))}</strong> — ${esc(L(s.text, l))}</li>`).join("")}</ul>
<h2>${esc(m.contact)}</h2>
<p><a href="mailto:${esc(profile.contact.email)}">${esc(profile.contact.email)}</a> · <a href="${esc(profile.contact.whatsapp)}">WhatsApp</a> · ${esc(m.portfolio)} ${social}</p>
</div></noscript>
<!-- noscript:end -->`;
}

const swap = (html, name, block) => {
  const re = new RegExp(`<!-- ${name}:start[\\s\\S]*?<!-- ${name}:end -->`);
  if (!re.test(html)) throw new Error(`index.html is missing the <!-- ${name}:start/end --> markers`);
  return html.replace(re, () => block);
};

/** Returns { path: html } for every language page, built from index.html. */
export function buildPages() {
  const src = readFileSync(join(root, "index.html"), "utf8");
  const out = {};
  for (const l of Object.keys(PAGES)) {
    let html = swap(swap(src, "seo", seoBlock(l)), "noscript", noscriptBlock(l));
    if (l !== "en") {
      html = html
        .replace(/<html lang="en">/, `<html lang="${l}" dir="${l === "ar" ? "rtl" : "ltr"}" data-page-lang="${l}">`)
        .replace(/data-root=""/, 'data-root="../"')
        .replace(/(["\s,])assets\//g, "$1../assets/")
        .replace(/(["\s,])portfolio\//g, "$1../portfolio/");
    }
    out[PAGES[l] + "index.html"] = html;
  }
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const [p, html] of Object.entries(buildPages())) {
    mkdirSync(dirname(join(root, p)), { recursive: true });
    writeFileSync(join(root, p), html);
    console.log(`✔ wrote ${p}`);
  }
}
