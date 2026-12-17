/**
 * Portfolio categories, in the order shown on the Portfolio section.
 * `slug` must match the folder in /portfolio/<slug>/ and the `category` field used in
 * data/projects.js (Graphic Design projects live in data/skills.js → `design`).
 * Text is { en, fr, ar }.
 *
 * `cover` is the image on the category card:
 *   - an image path (relative to the site root), or a list of 2–3 paths for a collage, or
 *   - { project: "<id>" } to use that project's own cover (YouTube / Vimeo thumbnail, or the
 *     live Instagram cover for a reel).
 */
export const categories = [
  { slug: "reels", number: "01", platform: "Instagram", format: "vertical",
    cover: { project: "reel-01" },
    title: { en: "Reels Editing", fr: "Montage de Reels", ar: "مونتاج الريلز" },
    summary: { en: "Short-form vertical edits for social media and personal brands.", fr: "Des montages verticaux courts pour les réseaux sociaux et les marques personnelles.", ar: "مونتاج عمودي قصير للسوشيال ميديا والعلامات الشخصية." } },
  { slug: "motion-graphics", number: "02", platform: "Vimeo", format: "landscape",
    cover: { project: "mg-01" },
    title: { en: "2D Motion Graphics", fr: "Motion design 2D", ar: "موشن جرافيك 2D" },
    summary: { en: "2D motion graphics and animated explainers by Yassine Boufares, a motion designer in Agadir, Morocco.", fr: "Motion design et animation 2D explicative et promotionnelle par Yassine Boufares, motion designer à Agadir, Maroc.", ar: "أعمال موشن جرافيك ثنائي الأبعاد توضيحية وترويجية لياسين بوفارس، مصمم موشن جرافيك في أكادير، المغرب." } },
  { slug: "youtube", number: "03", platform: "YouTube", format: "landscape",
    cover: { project: "yt-01" },
    title: { en: "YouTube Editing", fr: "Montage YouTube", ar: "مونتاج يوتيوب" },
    summary: { en: "Long-form edits for YouTube channels and educational content.", fr: "Des montages longs pour chaînes YouTube et contenus éducatifs.", ar: "مونتاج الفيديوهات الطويلة لقنوات يوتيوب والمحتوى التعليمي." } },
  { slug: "ads", number: "04", platform: "", format: "square",
    cover: "assets/thumbs/ads/ad-03.webp",
    title: { en: "Promotional & Advertising Videos", fr: "Vidéos promotionnelles & publicitaires", ar: "فيديوهات ترويجية وإعلانية" },
    summary: { en: "Commercial work: product, brand, healthcare and business advertising.", fr: "Travaux commerciaux : produits, marques, santé et entreprises.", ar: "أعمال تجارية: إعلانات المنتجات والعلامات التجارية والمجال الصحي والشركات." } },
  { slug: "graphic-design", number: "05", platform: "Behance", format: "design",
    cover: ["assets/design/social-media-2022/design-02.webp", "assets/design/social-media-2022/design-05.webp", "assets/design/social-media-2022/design-07.webp"],
    title: { en: "Graphic Design", fr: "Design graphique", ar: "التصميم الجرافيكي" },
    summary: { en: "Social media visuals, viewable in a full-screen gallery.", fr: "Visuels pour les réseaux sociaux, à parcourir en plein écran.", ar: "تصاميم لمواقع التواصل الاجتماعي، تُتصفّح بملء الشاشة." } },
];
