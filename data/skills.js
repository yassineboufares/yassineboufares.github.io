/** SKILLS — scores (0–100) as stated on the CV. AI tools are kept separate. */
export const software = [
  { name: "Adobe Premiere Pro", score: 90 },
  { name: "Adobe Illustrator", score: 80 },
  { name: "Adobe Photoshop", score: 75 },
  { name: "Adobe After Effects", score: 70 },
  { name: "Blender", score: 60 },
  { name: "DaVinci Resolve", score: 50 },
];
export const aiTools = [
  { name: "Claude", score: 50 },
  { name: "ChatGPT", score: 50 },
];
/**
 * GRAPHIC DESIGN projects — shown in the Portfolio's "Graphic Design" category and opened
 * in an on-site gallery. Images are the original project visuals from Behance, split into
 * one file per design (assets/design/<id>/). `url` is the original Behance project.
 */
export const design = [
  {
    id: "social-media-2022",
    name: { en: "Graphic Design", fr: "Design graphique", ar: "التصميم الجرافيكي" },
    project: "Social Media Design 2022",
    category: { en: "Graphic Design – Social Media Visuals", fr: "Design graphique – Visuels réseaux sociaux", ar: "تصميم جرافيكي – تصاميم لمواقع التواصل الاجتماعي" },
    year: "2022",
    platform: "Behance",
    url: "https://www.behance.net/gallery/160153119/Social-Media-Design-2022",
    description: {
      en: "A series of social media posts for brands in automotive, juice, coffee, ice cream, food and sportswear, designed in Photoshop.",
      fr: "Une série de publications pour les réseaux sociaux — automobile, jus, café, glaces, restauration et sportswear — réalisée sous Photoshop.",
      ar: "سلسلة منشورات لمواقع التواصل الاجتماعي لعلامات في مجالات السيارات والعصائر والقهوة والمثلجات والمطاعم والملابس الرياضية، صُمّمت ببرنامج Photoshop.",
    },
    cover: "assets/design/social-media-2022/cover.webp",
    images: Array.from({ length: 13 }, (_, i) => `assets/design/social-media-2022/design-${String(i + 1).padStart(2, "0")}.webp`),
    size: [600, 710],
  },
];
