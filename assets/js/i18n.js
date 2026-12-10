/**
 * i18n — English, French, Arabic (RTL).
 *
 *  t("key")            → interface string in the current language
 *  L(value)            → picks value[lang] from a data field ({en, fr, ar}) or returns a plain string
 *  setLang("ar")       → saves the choice, flips <html dir>, and fires "langchange"
 *
 * The chosen language is stored in localStorage ("yb-lang") so it is kept on return visits.
 */
export const LANGS = [
  { code: "en", label: "EN", name: "English", dir: "ltr", locale: "en-GB" },
  { code: "fr", label: "FR", name: "Français", dir: "ltr", locale: "fr-FR" },
  { code: "ar", label: "ع", name: "العربية", dir: "rtl", locale: "ar-MA" },
];
const KEY = "yb-lang";

function detect() {
  try { const s = localStorage.getItem(KEY); if (LANGS.some((l) => l.code === s)) return s; } catch {}
  const nav = (navigator.language || "en").slice(0, 2).toLowerCase();
  return LANGS.some((l) => l.code === nav) ? nav : "en";
}

let current = detect();
export const lang = () => current;
export const langInfo = (code = current) => LANGS.find((l) => l.code === code);
export const isRTL = () => langInfo().dir === "rtl";

function applyDocument() {
  const info = langInfo();
  document.documentElement.lang = info.code;
  document.documentElement.dir = info.dir;
}
applyDocument();

export function setLang(code) {
  if (!LANGS.some((l) => l.code === code) || code === current) return;
  current = code;
  try { localStorage.setItem(KEY, code); } catch {}
  applyDocument();
  document.dispatchEvent(new CustomEvent("langchange", { detail: { lang: code } }));
}

/** Localised field: {en, fr, ar} → string for current language (falls back to English). */
export function L(v, code = current) {
  if (v == null) return "";
  if (typeof v === "string" || typeof v === "number") return String(v);
  if (Array.isArray(v)) return v;
  return v[code] ?? v.en ?? "";
}

export function t(key, vars = {}) {
  const entry = DICT[key];
  let s = entry ? (entry[current] ?? entry.en) : key;
  for (const [k, val] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, val);
  return s;
}

export const fmtDate = (iso, code = current) => {
  try { return new Intl.DateTimeFormat(langInfo(code).locale, { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso)); }
  catch { return iso.slice(0, 10); }
};
export const fmtNumber = (n, digits = 1) => {
  try { return new Intl.NumberFormat(langInfo().locale === "ar-MA" ? "ar-MA-u-nu-latn" : langInfo().locale, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n); }
  catch { return n.toFixed(digits); }
};

/* ── Interface strings ────────────────────────────────────── */
const DICT = {
  // navigation & chrome
  "nav.about": { en: "About", fr: "À propos", ar: "نبذة" },
  "nav.experience": { en: "Experience", fr: "Parcours", ar: "الخبرة" },
  "nav.services": { en: "Services", fr: "Services", ar: "الخدمات" },
  "nav.work": { en: "Work", fr: "Projets", ar: "الأعمال" },
  "nav.reviews": { en: "Reviews", fr: "Avis", ar: "التقييمات" },
  "nav.contact": { en: "Contact", fr: "Contact", ar: "تواصل" },
  "nav.primary": { en: "Primary", fr: "Principale", ar: "الرئيسية" },
  "nav.mobile": { en: "Mobile", fr: "Mobile", ar: "الجوال" },
  "nav.footer": { en: "Footer", fr: "Pied de page", ar: "التذييل" },
  "nav.portfolio": { en: "Portfolio", fr: "Portfolio", ar: "معرض الأعمال" },
  "nav.home": { en: "Home", fr: "Accueil", ar: "الرئيسية" },
  "menu.open": { en: "Open menu", fr: "Ouvrir le menu", ar: "فتح القائمة" },
  "menu.close": { en: "Close menu", fr: "Fermer le menu", ar: "إغلاق القائمة" },
  "lang.label": { en: "Language", fr: "Langue", ar: "اللغة" },
  "skip": { en: "Skip to content", fr: "Aller au contenu", ar: "انتقل إلى المحتوى" },
  "newtab": { en: " (opens in a new tab)", fr: " (s’ouvre dans un nouvel onglet)", ar: " (يفتح في علامة تبويب جديدة)" },
  "home": { en: "home", fr: "accueil", ar: "الرئيسية" },
  "footer.note": { en: "All videos remain hosted on their original platforms.", fr: "Toutes les vidéos restent hébergées sur leurs plateformes d’origine.", ar: "جميع الفيديوهات مستضافة على منصاتها الأصلية." },
  "footer.top": { en: "Back to top ↑", fr: "Haut de page ↑", ar: "العودة للأعلى ↑" },
  "scroll.about": { en: "Scroll to About", fr: "Défiler vers À propos", ar: "انتقل إلى النبذة" },

  // hero
  "hero.viewPortfolio": { en: "View Portfolio", fr: "Voir le portfolio", ar: "شاهد الأعمال" },
  "hero.contact": { en: "Contact Me", fr: "Me contacter", ar: "تواصل معي" },
  "hero.cv": { en: "Download CV", fr: "Télécharger le CV", ar: "تحميل السيرة الذاتية" },
  "hero.cvSoon": { en: "CV available soon", fr: "CV bientôt disponible", ar: "السيرة الذاتية قريبًا" },
  "hero.insta": { en: "View Instagram Portfolio", fr: "Voir le portfolio Instagram", ar: "شاهد أعمالي على إنستغرام" },
  "hero.showcased": { en: "Showcased examples", fr: "Exemples présentés", ar: "عمل معروض" },
  "hero.portraitAlt": { en: "Portrait of Yassine Boufares", fr: "Portrait de Yassine Boufares", ar: "صورة ياسين بوفارس" },

  // about
  "about.kicker": { en: "About", fr: "À propos", ar: "نبذة" },
  "about.title": { en: "Visual storytelling,<br>built with care.", fr: "La narration visuelle,<br>construite avec soin.", ar: "سرد بصري<br>مصنوع بعناية." },
  "about.based": { en: "Based in", fr: "Basé à", ar: "المقر" },
  "about.focus": { en: "Focus", fr: "Spécialité", ar: "التركيز" },
  "about.focusText": { en: "Personal-brand content in the medical field", fr: "Contenu de marque personnelle dans le domaine médical", ar: "محتوى العلامة الشخصية في المجال الطبي" },
  "about.fields": { en: "Fields", fr: "Domaines", ar: "المجالات" },
  "about.fieldsText": { en: "Advertising · Education · Media", fr: "Publicité · Éducation · Médias", ar: "الإعلان · التعليم · الإعلام" },

  // experience / services
  "exp.kicker": { en: "Experience", fr: "Parcours", ar: "الخبرة" },
  "exp.title": { en: "Professional timeline", fr: "Parcours professionnel", ar: "المسار المهني" },
  "svc.kicker": { en: "Services", fr: "Services", ar: "الخدمات" },
  "svc.title": { en: "What I can make for you", fr: "Ce que je peux créer pour vous", ar: "ما يمكنني صنعه لك" },

  // motion craft
  "craft.kicker": { en: "Motion craft", fr: "Savoir-faire motion", ar: "حرفة الموشن" },
  "craft.title": { en: "The techniques behind the work", fr: "Les techniques derrière le travail", ar: "التقنيات وراء الأعمال" },
  "craft.note": { en: "Each tile is animated live in your browser — the same language I use in client videos. See it in action in my {link}.", fr: "Chaque vignette est animée en direct dans votre navigateur — le même langage que dans mes vidéos clients. À voir dans mon {link}.", ar: "كل بطاقة متحركة مباشرة في متصفحك — بنفس الأسلوب الذي أستخدمه في فيديوهات العملاء. شاهده في أعمال {link}." },
  "craft.link": { en: "2D motion graphics", fr: "motion design 2D", ar: "الموشن جرافيك" },
  "craft.kinetic": { en: "Kinetic Typography", fr: "Typographie cinétique", ar: "الطباعة الحركية" },
  "craft.kineticText": { en: "Words that move with rhythm and meaning.", fr: "Des mots qui bougent avec rythme et sens.", ar: "كلمات تتحرك بإيقاع ومعنى." },
  "craft.mg": { en: "2D Motion Graphics", fr: "Motion design 2D", ar: "موشن جرافيك ثنائي الأبعاد" },
  "craft.mgText": { en: "Explainers built from clean, timed animation.", fr: "Des vidéos explicatives à l’animation nette et bien rythmée.", ar: "فيديوهات توضيحية بحركة نظيفة ومضبوطة التوقيت." },
  "craft.shapes": { en: "Animated Shapes", fr: "Formes animées", ar: "أشكال متحركة" },
  "craft.shapesText": { en: "Geometry that builds, morphs and resolves.", fr: "Une géométrie qui se construit, se transforme et se résout.", ar: "هندسة تتشكّل وتتحوّل وتكتمل." },
  "craft.trans": { en: "Graphic Transitions", fr: "Transitions graphiques", ar: "انتقالات جرافيكية" },
  "craft.transText": { en: "Cuts and wipes that carry energy between scenes.", fr: "Des coupes et des volets qui portent l’énergie d’une scène à l’autre.", ar: "قطعات وانتقالات تنقل الطاقة بين المشاهد." },
  "craft.story": { en: "Visual Storytelling", fr: "Narration visuelle", ar: "السرد البصري" },
  "craft.storyText": { en: "Structure and pacing that keep viewers watching.", fr: "Une structure et un rythme qui retiennent le spectateur.", ar: "بناء وإيقاع يُبقيان المشاهد متابعًا." },

  // work
  "work.kicker": { en: "Portfolio", fr: "Portfolio", ar: "معرض الأعمال" },
  "work.title": { en: "Selected work", fr: "Projets choisis", ar: "أعمال مختارة" },
  "work.note": { en: "{n} examples across three disciplines. Open a category to watch them here on the site.", fr: "{n} exemples dans trois disciplines. Ouvrez une catégorie pour les regarder ici.", ar: "{n} عملًا في ثلاثة تخصصات. افتح أي قسم لمشاهدتها هنا على الموقع." },
  "work.examples": { en: "{n} examples", fr: "{n} exemples", ar: "{n} أعمال" },
  "work.open": { en: "Open category", fr: "Ouvrir la catégorie", ar: "افتح القسم" },

  // featured
  "feat.kicker": { en: "Featured project", fr: "Projet phare", ar: "مشروع مميز" },
  "feat.title": { en: "Ministry of Health", fr: "Ministère de la Santé", ar: "وزارة الصحة" },
  "feat.sub": { en: "2D Motion Graphics", fr: "Motion design 2D", ar: "موشن جرافيك ثنائي الأبعاد" },
  "feat.text": { en: "Three explanatory 2D motion graphics videos produced over two months.", fr: "Trois vidéos explicatives en motion design 2D réalisées en deux mois.", ar: "ثلاثة فيديوهات توضيحية بالموشن جرافيك ثنائي الأبعاد أُنتجت خلال شهرين." },
  "feat.format": { en: "Format", fr: "Format", ar: "النوع" },
  "feat.formatVal": { en: "2D explanatory animation", fr: "Animation 2D explicative", ar: "رسوم توضيحية ثنائية الأبعاد" },
  "feat.videos": { en: "Videos", fr: "Vidéos", ar: "الفيديوهات" },
  "feat.timeline": { en: "Timeline", fr: "Durée", ar: "المدة" },
  "feat.timelineVal": { en: "2 months", fr: "2 mois", ar: "شهران" },
  "feat.all": { en: "All motion graphics", fr: "Tout le motion design", ar: "كل أعمال الموشن جرافيك" },

  // video cards
  "video.play": { en: "Play {title} ({platform} player)", fr: "Lire {title} (lecteur {platform})", ar: "تشغيل {title} (مشغّل {platform})" },
  "video.watchOn": { en: "Watch on {platform}", fr: "Regarder sur {platform}", ar: "شاهد على {platform}" },
  "video.viewOn": { en: "View on {platform}", fr: "Voir sur {platform}", ar: "شاهد على {platform}" },
  "video.reel": { en: "Reel", fr: "Reel", ar: "ريل" },
  "video.loading": { en: "Loading {platform} player…", fr: "Chargement du lecteur {platform}…", ar: "جارٍ تحميل مشغّل {platform}…" },
  "video.loadingReel": { en: "Loading reel…", fr: "Chargement du reel…", ar: "جارٍ تحميل الريل…" },
  "video.error": { en: "The {platform} player couldn’t load here.", fr: "Le lecteur {platform} n’a pas pu se charger ici.", ar: "تعذّر تحميل مشغّل {platform} هنا." },
  "video.openOn": { en: "Open on {platform}", fr: "Ouvrir sur {platform}", ar: "افتح على {platform}" },
  "video.preview": { en: "Preview", fr: "Aperçu", ar: "معاينة" },

  // category page
  "cat.category": { en: "Category {n}", fr: "Catégorie {n}", ar: "القسم {n}" },
  "cat.lead": { en: "{n} examples — press play to watch here, or open them on {platform}.", fr: "{n} exemples — appuyez sur lecture pour regarder ici, ou ouvrez-les sur {platform}.", ar: "{n} أعمال — اضغط تشغيل للمشاهدة هنا، أو افتحها على {platform}." },
  "cat.more": { en: "More on {platform}", fr: "Plus sur {platform}", ar: "المزيد على {platform}" },
  "cat.tabs": { en: "Portfolio categories", fr: "Catégories du portfolio", ar: "أقسام الأعمال" },
  "cat.disciplines": { en: "Motion design disciplines", fr: "Disciplines du motion design", ar: "تخصصات الموشن ديزاين" },
  "cat.instaNote": { en: "Instagram players load from instagram.com. If one is blocked by your browser, use “View on Instagram”.", fr: "Les lecteurs Instagram se chargent depuis instagram.com. Si l’un d’eux est bloqué, utilisez « Voir sur Instagram ».", ar: "تُحمَّل مشغلات إنستغرام من instagram.com. إذا حجبها متصفحك، استخدم «شاهد على إنستغرام»." },
  "cat.nextKicker": { en: "Have a project in mind?", fr: "Un projet en tête ?", ar: "عندك مشروع في بالك؟" },
  "cat.nextTitle": { en: "Let’s talk about your video.", fr: "Parlons de votre vidéo.", ar: "لنتحدث عن الفيديو الخاص بك." },
  "cat.next": { en: "Next: {title}", fr: "Suivant : {title}", ar: "التالي: {title}" },
  "cat.examplesLabel": { en: "{title} examples", fr: "Exemples — {title}", ar: "أعمال {title}" },

  // testimonials & reviews
  "rev.kicker": { en: "Client reviews", fr: "Avis clients", ar: "آراء العملاء" },
  "rev.title": { en: "In their words", fr: "Avec leurs mots", ar: "بكلماتهم" },
  "rev.client": { en: "Client", fr: "Client", ar: "عميل" },
  "rev.average": { en: "Average rating", fr: "Note moyenne", ar: "متوسط التقييم" },
  "rev.basedOn": { en: "Based on {n} approved reviews", fr: "Basé sur {n} avis approuvés", ar: "بناءً على {n} من التقييمات المعتمدة" },
  "rev.basedOn1": { en: "Based on 1 approved review", fr: "Basé sur 1 avis approuvé", ar: "بناءً على تقييم معتمد واحد" },
  "rev.none": { en: "No reviews published yet — be the first to share your experience.", fr: "Aucun avis publié pour l’instant — soyez le premier à partager votre expérience.", ar: "لا توجد تقييمات منشورة بعد — كن أول من يشارك تجربته." },
  "rev.outOf": { en: "{v} out of 5 stars", fr: "{v} sur 5 étoiles", ar: "{v} من 5 نجوم" },
  "rev.stars": { en: "{n} stars", fr: "{n} étoiles", ar: "{n} نجوم" },
  "rev.translatedFrom": { en: "Translated from {lang}", fr: "Traduit de l’{lang}", ar: "مترجم من {lang}" },
  "rev.showOriginal": { en: "Show original", fr: "Voir l’original", ar: "عرض النص الأصلي" },
  "rev.showTranslation": { en: "Show translation", fr: "Voir la traduction", ar: "عرض الترجمة" },
  "rev.service": { en: "Service", fr: "Service", ar: "الخدمة" },
  "rev.write": { en: "Write a review", fr: "Laisser un avis", ar: "اكتب تقييمك" },
  "rev.loadError": { en: "Reviews couldn’t be loaded right now.", fr: "Les avis n’ont pas pu être chargés pour le moment.", ar: "تعذّر تحميل التقييمات حاليًا." },
  "rev.notOpen": { en: "Online reviews will open soon.", fr: "Les avis en ligne seront bientôt ouverts.", ar: "ستُفتح التقييمات عبر الإنترنت قريبًا." },
  "rev.more": { en: "Show more reviews", fr: "Afficher plus d’avis", ar: "عرض المزيد من التقييمات" },
  "lang.en": { en: "English", fr: "anglais", ar: "الإنجليزية" },
  "lang.fr": { en: "French", fr: "français", ar: "الفرنسية" },
  "lang.ar": { en: "Arabic", fr: "arabe", ar: "العربية" },

  // review form
  "rf.title": { en: "Share your experience", fr: "Partagez votre expérience", ar: "شارك تجربتك" },
  "rf.intro": { en: "No account needed. Your review will be published after approval. You can write in Arabic, French or English.", fr: "Aucun compte nécessaire. Votre avis sera publié après validation. Vous pouvez écrire en arabe, en français ou en anglais.", ar: "لا حاجة لإنشاء حساب. سيُنشر تقييمك بعد المراجعة. يمكنك الكتابة بالعربية أو الفرنسية أو الإنجليزية." },
  "rf.name": { en: "Full name", fr: "Nom complet", ar: "الاسم الكامل" },
  "rf.company": { en: "Company or professional title", fr: "Entreprise ou titre professionnel", ar: "الشركة أو المسمى المهني" },
  "rf.optional": { en: "optional", fr: "facultatif", ar: "اختياري" },
  "rf.rating": { en: "Your rating", fr: "Votre note", ar: "تقييمك" },
  "rf.ratingHint": { en: "Click or use the arrow keys. Half stars allowed.", fr: "Cliquez ou utilisez les flèches. Demi-étoiles possibles.", ar: "اضغط أو استخدم الأسهم. يمكن اختيار نصف نجمة." },
  "rf.ratingNone": { en: "Not rated yet", fr: "Pas encore noté", ar: "لم يتم التقييم بعد" },
  "rf.service": { en: "Service received", fr: "Service reçu", ar: "الخدمة المقدَّمة" },
  "rf.servicePick": { en: "Select a service (optional)", fr: "Choisir un service (facultatif)", ar: "اختر خدمة (اختياري)" },
  "rf.other": { en: "Other", fr: "Autre", ar: "أخرى" },
  "rf.review": { en: "Your review", fr: "Votre avis", ar: "تقييمك المكتوب" },
  "rf.submit": { en: "Submit review", fr: "Envoyer l’avis", ar: "إرسال التقييم" },
  "rf.sending": { en: "Sending…", fr: "Envoi…", ar: "جارٍ الإرسال…" },
  "rf.cancel": { en: "Cancel", fr: "Annuler", ar: "إلغاء" },
  "rf.success": { en: "Thank you! Your review was received and will appear after approval.", fr: "Merci ! Votre avis a bien été reçu et apparaîtra après validation.", ar: "شكرًا لك! تم استلام تقييمك وسيظهر بعد الموافقة عليه." },
  "rf.errRequired": { en: "Please fill in your name, choose a rating and write your review.", fr: "Veuillez indiquer votre nom, choisir une note et écrire votre avis.", ar: "يرجى كتابة اسمك واختيار التقييم وكتابة رأيك." },
  "rf.errName": { en: "Name must be 2–80 characters.", fr: "Le nom doit contenir entre 2 et 80 caractères.", ar: "يجب أن يتكون الاسم من 2 إلى 80 حرفًا." },
  "rf.errText": { en: "Review must be 10–2000 characters.", fr: "L’avis doit contenir entre 10 et 2000 caractères.", ar: "يجب أن يتكون التقييم من 10 إلى 2000 حرف." },
  "rf.errLinks": { en: "Please remove links from your review.", fr: "Veuillez retirer les liens de votre avis.", ar: "يرجى إزالة الروابط من تقييمك." },
  "rf.errRate": { en: "Too many submissions. Please try again later.", fr: "Trop d’envois. Veuillez réessayer plus tard.", ar: "عدد كبير من المحاولات. يرجى المحاولة لاحقًا." },
  "rf.errNetwork": { en: "Your review couldn’t be sent. Please check your connection and try again.", fr: "Votre avis n’a pas pu être envoyé. Vérifiez votre connexion et réessayez.", ar: "تعذّر إرسال تقييمك. تحقق من اتصالك وحاول مرة أخرى." },
  "rf.errNotOpen": { en: "Online reviews aren’t open yet. Please contact me by email instead.", fr: "Les avis en ligne ne sont pas encore ouverts. Contactez-moi plutôt par e-mail.", ar: "التقييمات عبر الإنترنت غير مفتوحة بعد. يرجى التواصل معي عبر البريد الإلكتروني." },
  "rf.chars": { en: "{n} / 2000", fr: "{n} / 2000", ar: "{n} / 2000" },

  // skills / education / languages
  "skills.kicker": { en: "Tools, education & languages", fr: "Outils, formation et langues", ar: "الأدوات والتعليم واللغات" },
  "skills.title": { en: "The toolkit", fr: "La boîte à outils", ar: "صندوق الأدوات" },
  "skills.software": { en: "Editing & design software", fr: "Logiciels de montage et de design", ar: "برامج المونتاج والتصميم" },
  "skills.ai": { en: "AI assistants", fr: "Assistants IA", ar: "مساعدات الذكاء الاصطناعي" },
  "skills.aiNote": { en: "— used for workflow support, not editing", fr: "— utilisés pour l’organisation du travail, pas pour le montage", ar: "— للمساعدة في سير العمل، وليس للمونتاج" },
  "skills.edu": { en: "Education", fr: "Formation", ar: "التعليم" },
  "skills.langs": { en: "Languages", fr: "Langues", ar: "اللغات" },
  "skills.interests": { en: "Interests", fr: "Centres d’intérêt", ar: "الاهتمامات" },

  // contact
  "contact.kicker": { en: "Contact", fr: "Contact", ar: "تواصل" },
  "contact.title": { en: "Let’s make your<br>next video.", fr: "Créons votre<br>prochaine vidéo.", ar: "لنصنع<br>الفيديو القادم معًا." },
  "contact.text": { en: "Tell me about your project — the fastest way to reach me is by email or WhatsApp.", fr: "Parlez-moi de votre projet — le plus rapide est de m’écrire par e-mail ou WhatsApp.", ar: "حدثني عن مشروعك — أسرع طريقة للتواصل معي هي البريد الإلكتروني أو واتساب." },
  "contact.email": { en: "Email me", fr: "M’écrire", ar: "راسلني" },
  "contact.whatsapp": { en: "WhatsApp", fr: "WhatsApp", ar: "واتساب" },
  "form.note": { en: "This form opens your email app with your message ready to send. Nothing is stored on this website.", fr: "Ce formulaire ouvre votre messagerie avec votre message prêt à envoyer. Rien n’est enregistré sur ce site.", ar: "يفتح هذا النموذج تطبيق البريد لديك ورسالتك جاهزة للإرسال. لا يتم حفظ أي شيء على هذا الموقع." },
  "form.name": { en: "Your name", fr: "Votre nom", ar: "اسمك" },
  "form.email": { en: "Your email", fr: "Votre e-mail", ar: "بريدك الإلكتروني" },
  "form.type": { en: "Project type", fr: "Type de projet", ar: "نوع المشروع" },
  "form.message": { en: "Message", fr: "Message", ar: "الرسالة" },
  "form.submit": { en: "Open in email app", fr: "Ouvrir dans la messagerie", ar: "افتح في تطبيق البريد" },
  "form.error": { en: "Please add your name, a valid email and a short message.", fr: "Veuillez indiquer votre nom, un e-mail valide et un court message.", ar: "يرجى إدخال اسمك وبريد إلكتروني صحيح ورسالة قصيرة." },
  "form.subject": { en: "Project inquiry", fr: "Demande de projet", ar: "استفسار عن مشروع" },
  "form.from": { en: "from", fr: "de", ar: "من" },

  // admin
  "adm.title": { en: "Reviews admin", fr: "Administration des avis", ar: "إدارة التقييمات" },
  "adm.login": { en: "Sign in", fr: "Se connecter", ar: "تسجيل الدخول" },
  "adm.email": { en: "Email", fr: "E-mail", ar: "البريد الإلكتروني" },
  "adm.password": { en: "Password", fr: "Mot de passe", ar: "كلمة المرور" },
  "adm.logout": { en: "Sign out", fr: "Se déconnecter", ar: "تسجيل الخروج" },
  "adm.badLogin": { en: "Sign-in failed. Check your email and password.", fr: "Échec de connexion. Vérifiez votre e-mail et votre mot de passe.", ar: "فشل تسجيل الدخول. تحقق من البريد وكلمة المرور." },
  "adm.notAdmin": { en: "This account is not an administrator.", fr: "Ce compte n’est pas administrateur.", ar: "هذا الحساب ليس حساب مسؤول." },
  "adm.notConfigured": { en: "Supabase is not configured yet. Add your project URL and anon key in data/config.js.", fr: "Supabase n’est pas encore configuré. Ajoutez l’URL du projet et la clé anon dans data/config.js.", ar: "لم يتم إعداد Supabase بعد. أضف رابط المشروع والمفتاح العام في data/config.js." },
  "adm.pending": { en: "Pending", fr: "En attente", ar: "قيد المراجعة" },
  "adm.approved": { en: "Approved", fr: "Approuvés", ar: "مقبولة" },
  "adm.rejected": { en: "Rejected", fr: "Refusés", ar: "مرفوضة" },
  "adm.all": { en: "All", fr: "Tous", ar: "الكل" },
  "adm.approve": { en: "Approve", fr: "Approuver", ar: "قبول" },
  "adm.reject": { en: "Reject", fr: "Refuser", ar: "رفض" },
  "adm.delete": { en: "Delete", fr: "Supprimer", ar: "حذف" },
  "adm.save": { en: "Save changes", fr: "Enregistrer", ar: "حفظ التغييرات" },
  "adm.retranslate": { en: "Re-translate", fr: "Retraduire", ar: "إعادة الترجمة" },
  "adm.original": { en: "Original ({lang})", fr: "Original ({lang})", ar: "الأصل ({lang})" },
  "adm.translation": { en: "Translation — {lang}", fr: "Traduction — {lang}", ar: "الترجمة — {lang}" },
  "adm.confirmDelete": { en: "Delete this review permanently?", fr: "Supprimer définitivement cet avis ?", ar: "حذف هذا التقييم نهائيًا؟" },
  "adm.saved": { en: "Saved.", fr: "Enregistré.", ar: "تم الحفظ." },
  "adm.failed": { en: "Action failed: {msg}", fr: "Échec de l’action : {msg}", ar: "فشل الإجراء: {msg}" },
  "adm.empty": { en: "No reviews here.", fr: "Aucun avis ici.", ar: "لا توجد تقييمات هنا." },
  "adm.trStatus": { en: "Translation: {s}", fr: "Traduction : {s}", ar: "الترجمة: {s}" },
  "adm.refresh": { en: "Refresh", fr: "Actualiser", ar: "تحديث" },
  "adm.backToSite": { en: "Back to site", fr: "Retour au site", ar: "العودة إلى الموقع" },
};
