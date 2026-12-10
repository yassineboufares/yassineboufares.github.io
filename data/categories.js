/**
 * Portfolio categories. `slug` must match the folder in /portfolio/<slug>/
 * and the `category` field used in data/projects.js. Text is { en, fr, ar }.
 */
export const categories = [
  { slug: "reels", number: "01", platform: "Instagram", format: "vertical",
    title: { en: "Reels Editing", fr: "Montage de Reels", ar: "مونتاج الريلز" },
    summary: { en: "Short-form vertical edits for social media and personal brands.", fr: "Des montages verticaux courts pour les réseaux sociaux et les marques personnelles.", ar: "مونتاج عمودي قصير للسوشيال ميديا والعلامات الشخصية." } },
  { slug: "motion-graphics", number: "02", platform: "Vimeo", format: "landscape",
    title: { en: "2D Motion Graphics", fr: "Motion design 2D", ar: "موشن جرافيك ثنائي الأبعاد" },
    summary: { en: "Explanatory and promotional 2D animation.", fr: "Animation 2D explicative et promotionnelle.", ar: "رسوم متحركة ثنائية الأبعاد توضيحية وترويجية." } },
  { slug: "youtube", number: "03", platform: "YouTube", format: "landscape",
    title: { en: "YouTube Editing", fr: "Montage YouTube", ar: "مونتاج يوتيوب" },
    summary: { en: "Long-form edits for YouTube channels and educational content.", fr: "Des montages longs pour chaînes YouTube et contenus éducatifs.", ar: "مونتاج الفيديوهات الطويلة لقنوات يوتيوب والمحتوى التعليمي." } },
];
