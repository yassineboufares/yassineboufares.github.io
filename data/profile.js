/**
 * PROFILE & CONTACT — edit here, the whole site updates.
 * Text fields are { en, fr, ar }. Paths are relative to the site root.
 */
export const profile = {
  name: "Yassine Boufares",
  nameAr: "ياسين بوفارس",
  firstName: "Yassine",
  lastName: "Boufares",
  title: {
    en: "Video Editor & Motion Graphics Designer",
    fr: "Monteur vidéo & Motion Designer",
    ar: "مونتير فيديو ومصمم موشن جرافيك",
  },
  // Hero role, split in two parts around the connector
  role: {
    en: ["Video Editor", "&", "Motion Graphics Designer"],
    fr: ["Monteur vidéo", "&", "Motion Designer"],
    ar: ["مونتير فيديو", "و", "مصمم موشن جرافيك"],
  },
  location: { en: "Agadir, Morocco", fr: "Agadir, Maroc", ar: "أكادير، المغرب" },
  positioning: {
    en: "I help companies and business owners transform their messages into engaging visual content.",
    fr: "J’aide les entreprises et les entrepreneurs à transformer leurs messages en contenus visuels captivants.",
    ar: "أساعد الشركات وأصحاب المشاريع على تحويل رسائلهم إلى محتوى بصري جذّاب.",
  },
  summary: {
    en: "I’m a Video Editor and Motion Graphics Designer with 4 years of experience. I help companies and business owners transform their messages into engaging visual content. I have produced and delivered over 2,000 videos across different fields, including advertising, education and media. Over the past year, my focus has been on personal-brand content in the medical field. I believe in continuous improvement, and I make sure every piece of work I deliver reflects your company’s professional standards and the quality of its brand.",
    fr: "Je suis monteur vidéo et motion designer avec 4 ans d’expérience. J’aide les entreprises et les entrepreneurs à transformer leurs messages en contenus visuels captivants. J’ai produit et livré plus de 2 000 vidéos dans différents domaines, notamment la publicité, l’éducation et les médias. Depuis un an, je me concentre sur le contenu de marque personnelle dans le domaine médical. Je crois en l’amélioration continue et je veille à ce que chaque travail livré reflète les standards professionnels de votre entreprise et la qualité de sa marque.",
    ar: "أنا مونتير فيديو ومصمم موشن جرافيك بخبرة 4 سنوات. أساعد الشركات وأصحاب المشاريع على تحويل رسائلهم إلى محتوى بصري جذّاب. أنتجتُ وسلّمتُ أكثر من 2000 فيديو في مجالات مختلفة، منها الإعلان والتعليم والإعلام. خلال السنة الأخيرة، ركّزتُ على محتوى العلامة الشخصية في المجال الطبي. أؤمن بالتطوير المستمر، وأحرص على أن يعكس كل عمل أقدمه معايير شركتك المهنية وجودة علامتها.",
  },

  // Original portrait from the CV — do not replace with a generated/edited image.
  portrait: "assets/yassine-boufares-portrait.png",
  // Crop is done only with CSS object-position (no image editing).
  portraitPosition: "50% 20%",
  cv: "assets/Yassine_Boufares_CV.pdf",

  // Real figures from the CV only.
  metrics: [
    { value: { en: "4", fr: "4", ar: "4" }, label: { en: "Years of experience", fr: "Années d’expérience", ar: "سنوات من الخبرة" } },
    { value: { en: "2,000+", fr: "2 000+", ar: "+2000" }, label: { en: "Videos produced & delivered", fr: "Vidéos produites et livrées", ar: "فيديو أُنتج وسُلّم" } },
  ],

  // Optional — set `show: false` to hide.
  availability: {
    show: true,
    text: {
      en: "Available for full-time work — on-site or remote",
      fr: "Disponible à temps plein — sur site ou à distance",
      ar: "متاح للعمل بدوام كامل — حضوريًا أو عن بُعد",
    },
  },

  contact: {
    email: "yassineboufares0@gmail.com",
    phoneDisplay: "0656094000",
    phoneHref: "tel:+212656094000",
    whatsapp: "https://wa.me/212656094000",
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
    { name: { en: "Amazigh", fr: "Amazigh", ar: "الأمازيغية" }, level: { en: "Native", fr: "Langue maternelle", ar: "اللغة الأم" } },
    { name: { en: "Arabic", fr: "Arabe", ar: "العربية" }, level: { en: "Excellent", fr: "Excellent", ar: "ممتاز" } },
    { name: { en: "English", fr: "Anglais", ar: "الإنجليزية" }, level: { en: "Intermediate", fr: "Intermédiaire", ar: "متوسط" } },
    { name: { en: "French", fr: "Français", ar: "الفرنسية" }, level: { en: "Intermediate", fr: "Intermédiaire", ar: "متوسط" } },
  ],

  education: [
    { title: { en: "Economics studies — 2 years", fr: "Études en économie — 2 ans", ar: "دراسات في الاقتصاد — سنتان" },
      place: { en: "Ibn Zohr University, Ait Melloul", fr: "Université Ibn Zohr, Aït Melloul", ar: "جامعة ابن زهر، أيت ملول" }, period: "" },
    { title: { en: "Baccalaureate", fr: "Baccalauréat", ar: "البكالوريا" }, place: "", period: "2016" },
    { title: { en: "Continuous self-learning", fr: "Autoformation continue", ar: "التعلّم الذاتي المستمر" },
      place: "YouTube · Udemy · Coursera · LinkedIn Learning", period: { en: "Ongoing", fr: "En continu", ar: "مستمر" } },
  ],

  interests: [
    { en: "Travel & discovering cultures", fr: "Voyages et découverte des cultures", ar: "السفر واكتشاف الثقافات" },
    { en: "Photography", fr: "Photographie", ar: "التصوير الفوتوغرافي" },
    { en: "Digital content creation", fr: "Création de contenu numérique", ar: "صناعة المحتوى الرقمي" },
  ],
};
