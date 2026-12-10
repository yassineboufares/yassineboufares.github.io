/**
 * PROFILE & CONTACT — edit here, the whole site updates.
 * Paths are relative to the site root.
 */
export const profile = {
  name: "Yassine Boufares",
  firstName: "Yassine",
  lastName: "Boufares",
  title: "Video Editor & Motion Graphics Designer",
  location: "Agadir, Morocco",
  positioning:
    "I help companies and business owners transform their messages into engaging visual content.",
  summary:
    "I’m a Video Editor and Motion Graphics Designer with 4 years of experience. I help companies and business owners transform their messages into engaging visual content. I have produced and delivered over 2,000 videos across different fields, including advertising, education and media. Over the past year, my focus has been on personal-brand content in the medical field. I value quality, continuous improvement and attention to detail in every project.",

  // Original portrait from the CV — do not replace with a generated/edited image.
  portrait: "assets/yassine-boufares-portrait.png",
  portraitAlt: "Portrait of Yassine Boufares",
  // Crop is done only with CSS object-position (no image editing).
  portraitPosition: "50% 20%",
  cv: "assets/Yassine_Boufares_CV.pdf",

  // Real figures from the CV only.
  metrics: [
    { value: "4", label: "Years of experience" },
    { value: "2,000+", label: "Videos produced & delivered" },
  ],

  // Optional — set `show: false` to hide.
  availability: {
    show: true,
    text: "Available for full-time work — on-site or remote",
  },

  contact: {
    email: "yassineboufares0@gmail.com",
    phoneDisplay: "0656094000",
    phoneHref: "tel:+212656094000",
    whatsapp: "https://wa.me/212656090400",
  },

  social: [
    { id: "instagram", label: "Instagram", handle: "@boufares.d.editor",
      url: "https://www.instagram.com/boufares.d.editor?gwpx=a3kwdDBydzM3aTYy&utm_source=qr" },
    { id: "vimeo", label: "Vimeo", handle: "yassineboufares",
      url: "https://vimeo.com/yassineboufares" },
    { id: "youtube", label: "YouTube", handle: "@yassineboufares",
      url: "https://youtube.com/@yassineboufares?si=4VLVzkGqdZsSeP-e" },
  ],

  languages: [
    { name: "Amazigh", level: "Native" },
    { name: "Arabic", level: "Excellent" },
    { name: "English", level: "Intermediate" },
    { name: "French", level: "Intermediate" },
  ],

  education: [
    { title: "Economics studies — 2 years", place: "Ibn Zohr University, Ait Melloul", period: "" },
    { title: "Baccalaureate", place: "", period: "2016" },
    { title: "Continuous self-learning", place: "YouTube · Udemy · Coursera · LinkedIn Learning", period: "Ongoing" },
  ],

  interests: ["Travel & discovering cultures", "Photography", "Digital content creation"],
};
