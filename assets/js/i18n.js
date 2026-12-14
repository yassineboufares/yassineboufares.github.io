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
  // Language pages (/fr/, /ar/) set <html data-page-lang>: that language wins.
  const page = document.documentElement.dataset.pageLang;
  if (LANGS.some((l) => l.code === page)) return page;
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
  "nav.about": { en: "About", fr: "Profil", ar: "من أنا" },
  "nav.experience": { en: "Experience", fr: "Parcours", ar: "الخبرة" },
  "nav.services": { en: "Services", fr: "Services", ar: "الخدمات" },
  "nav.work": { en: "Work", fr: "Projets", ar: "الأعمال" },
  "nav.reviews": { en: "Reviews", fr: "Avis", ar: "التقييمات" },
  "nav.contact": { en: "Contact", fr: "Contact", ar: "تواصل" },
  "nav.process": { en: "Process", fr: "Méthode", ar: "طريقة العمل" },
  "nav.cv": { en: "CV", fr: "CV", ar: "السيرة الذاتية" },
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
  "scroll.next": { en: "Scroll to About", fr: "Défiler vers le profil", ar: "انتقل إلى نبذة عني" },

  "nav.humai": { en: "HUMAI", fr: "HUMAI", ar: "HUMAI" },
  "svc.available": { en: "Taking projects now", fr: "Disponible pour vos projets", ar: "متاح لاستقبال المشاريع" },
  "svc.note": { en: "About four years of professional video editing and motion graphics, and 2,000+ videos delivered.", fr: "Environ quatre ans d’expérience professionnelle en montage vidéo et motion design, et plus de 2 000 vidéos livrées.", ar: "حوالي أربع سنوات من الخبرة المهنية في المونتاج والموشن جرافيك، وأكثر من 2000 فيديو مُسلَّم." },
  "svc.proof": { en: "See examples", fr: "Voir des exemples", ar: "شاهد أمثلة" },
  "svc.proofAll": { en: "See the portfolio", fr: "Voir le portfolio", ar: "شاهد الأعمال" },
  "svc.ctaText": { en: "Have a video to make? Tell me about it — I usually reply within a day.", fr: "Une vidéo à réaliser ? Parlez-m’en — je réponds généralement sous 24 h.", ar: "عندك فيديو تريد إنجازه؟ حدّثني عنه — عادةً أرد خلال يوم." },
  "svc.cta": { en: "Start a project", fr: "Lancer un projet", ar: "ابدأ مشروعك" },
  "humai.kicker": { en: "Future project", fr: "Projet à venir", ar: "مشروع مستقبلي" },
  "humai.status": { en: "Coming soon — 2027", fr: "Bientôt — 2027", ar: "قريبًا — 2027" },
  "humai.title": { en: "Human Creativity. AI-Powered Possibilities.", fr: "Créativité humaine. Possibilités décuplées par l’IA.", ar: "إبداع إنساني. إمكانيات بقوة الذكاء الاصطناعي." },
  "humai.lead": { en: "Combining professional creative experience with artificial intelligence to explore new possibilities in visual production.", fr: "Associer l’expérience créative professionnelle à l’intelligence artificielle pour explorer de nouvelles possibilités en production visuelle.", ar: "الجمع بين الخبرة الإبداعية المهنية والذكاء الاصطناعي لاستكشاف إمكانيات جديدة في الإنتاج البصري." },
  "humai.p1": { en: "Human experience", fr: "Expérience humaine", ar: "الخبرة الإنسانية" },
  "humai.p2": { en: "Creative direction & storytelling", fr: "Direction créative & narration", ar: "الإخراج الإبداعي والسرد" },
  "humai.p3": { en: "Editing & motion graphics", fr: "Montage & motion design", ar: "المونتاج والموشن جرافيك" },
  "humai.p4": { en: "AI tools & workflows", fr: "Outils & workflows IA", ar: "أدوات الذكاء الاصطناعي ومسارات العمل" },
  "humai.futureTitle": { en: "What HUMAI is preparing", fr: "Ce que HUMAI prépare", ar: "ما يُحضّره HUMAI" },
  "humai.i1": { en: "AI-assisted video production", fr: "Production vidéo assistée par l’IA", ar: "إنتاج فيديو بمساعدة الذكاء الاصطناعي" },
  "humai.i2": { en: "AI-generated visual storytelling", fr: "Narration visuelle générée par l’IA", ar: "سرد بصري مولَّد بالذكاء الاصطناعي" },
  "humai.i3": { en: "Hybrid human + AI creative workflows", fr: "Workflows créatifs hybrides humain + IA", ar: "مسارات عمل إبداعية هجينة بين الإنسان والذكاء الاصطناعي" },
  "humai.i4": { en: "Experimental video concepts", fr: "Concepts vidéo expérimentaux", ar: "مفاهيم فيديو تجريبية" },
  "humai.planned": { en: "Planned", fr: "Prévu", ar: "قيد التحضير" },
  "humai.note": { en: "HUMAI is in preparation and not available to book yet.", fr: "HUMAI est en préparation et n’est pas encore disponible à la réservation.", ar: "مشروع HUMAI قيد التحضير وغير متاح للطلب بعد." },
  "humai.noteLink": { en: "My current services are available today →", fr: "Mes services actuels sont disponibles dès aujourd’hui →", ar: "خدماتي الحالية متاحة اليوم ←" },
  "rev.translate": { en: "Translate", fr: "Traduire", ar: "ترجمة" },
  "rf.country": { en: "Country", fr: "Pays", ar: "البلد" },
  "rf.successPending": { en: "Thank you! Your review was received and will appear after a quick check.", fr: "Merci ! Votre avis a bien été reçu et apparaîtra après une rapide vérification.", ar: "شكرًا لك! تم استلام تقييمك وسيظهر بعد مراجعة سريعة." },
  "rf.errDuplicate": { en: "You already sent this review.", fr: "Vous avez déjà envoyé cet avis.", ar: "لقد أرسلت هذا التقييم من قبل." },
  "rf.errCountry": { en: "Country must be 60 characters or fewer.", fr: "Le pays doit contenir 60 caractères au maximum.", ar: "يجب ألا يتجاوز اسم البلد 60 حرفًا." },
  "adm.manualTr": { en: "Manual translations (optional)", fr: "Traductions manuelles (facultatif)", ar: "ترجمات يدوية (اختياري)" },
  // hero
  "hero.viewPortfolio": { en: "View Portfolio", fr: "Voir le portfolio", ar: "شاهد الأعمال" },
  "hero.contact": { en: "Contact Me", fr: "Me contacter", ar: "تواصل معي" },
  "hero.cv": { en: "Download CV", fr: "Télécharger le CV", ar: "تحميل السيرة الذاتية" },
  "hero.cvSoon": { en: "CV available soon", fr: "CV bientôt disponible", ar: "السيرة الذاتية قريبًا" },
  "hero.insta": { en: "View Instagram Portfolio", fr: "Voir le portfolio Instagram", ar: "شاهد أعمالي على إنستغرام" },
  "hero.showcased": { en: "Showcased examples", fr: "Exemples présentés", ar: "عمل معروض" },
  "hero.portraitAlt": { en: "Yassine Boufares, video editor and motion designer in Agadir, Morocco", fr: "Yassine Boufares, monteur vidéo et motion designer à Agadir, Maroc", ar: "ياسين بوفارس، مونتير فيديو ومصمم موشن جرافيك في أكادير، المغرب" },

  // about
  "about.kicker": { en: "About me", fr: "À propos", ar: "من أنا" },
  "proc.kicker": { en: "My creative process", fr: "Ma méthode de travail", ar: "طريقة عملي" },
  "proc.title": { en: "From first call<br>to final delivery.", fr: "Du premier appel<br>à la livraison finale.", ar: "من أول مكالمة<br>إلى التسليم النهائي." },
  "proc.note": { en: "Seven clear steps, so you always know what happens next, what is included and when to pay.", fr: "Sept étapes claires : vous savez toujours ce qui suit, ce qui est inclus et quand payer.", ar: "سبع خطوات واضحة، لتعرف دائمًا ما الخطوة التالية وما المشمول ومتى تدفع." },
  "proc.step": { en: "Step", fr: "Étape", ar: "الخطوة" },
  "proc.terms": { en: "Project terms & important details", fr: "Conditions du projet & détails importants", ar: "شروط المشروع وتفاصيل مهمة" },
  "proc.termsHint": { en: "Publication permissions, source files, formats, file retention and payment.", fr: "Autorisations de publication, fichiers sources, formats, conservation et paiement.", ar: "أذونات النشر، الملفات المصدرية، الصيغ، حفظ الملفات، والدفع." },
  "proc.cta": { en: "Ready to start? Tell me about your project and we will book the discovery call.", fr: "Prêt à commencer ? Parlez-moi de votre projet et nous fixerons l’appel découverte.", ar: "جاهز للبدء؟ أخبرني عن مشروعك وسنحدد موعد مكالمة التعارف." },
  "about.statCompanies": { en: "Companies worked with", fr: "Entreprises accompagnées", ar: "شركات عملتُ معها" },
  "about.selfTitle": { en: "Self-taught", fr: "Autodidacte", ar: "تعلّم ذاتي" },
  "about.selfText": { en: "Skills built through hands-on projects and continuous learning.", fr: "Des compétences construites par la pratique et l’apprentissage continu.", ar: "مهارات بُنيت عبر المشاريع العملية والتعلّم المستمر." },
  "about.pathTitle": { en: "From teams to freelance", fr: "Des équipes au freelance", ar: "من العمل مع الفرق إلى العمل الحر" },
  "about.pathText": { en: "Video editing and motion graphics for several companies, followed by independent freelance work for clients.", fr: "Montage vidéo et motion design pour plusieurs entreprises, puis travail indépendant en freelance pour des clients.", ar: "مونتاج وموشن جرافيك لصالح عدة شركات، ثم العمل الحر المستقل مع العملاء." },
  "about.title": { en: "Visual storytelling,<br>built with care.", fr: "La narration visuelle,<br>construite avec soin.", ar: "سرد بصري<br>مصنوع بعناية." },
  "about.based": { en: "Based in", fr: "Basé à", ar: "المقر" },
  "about.focus": { en: "Focus", fr: "Spécialité", ar: "التركيز" },
  "about.focusText": { en: "Personal-brand content in the medical field", fr: "Contenu de marque personnelle dans le domaine médical", ar: "محتوى العلامة الشخصية في المجال الطبي" },
  "about.fields": { en: "Fields", fr: "Domaines", ar: "المجالات" },
  "about.fieldsText": { en: "Advertising · Education · Media", fr: "Publicité · Éducation · Médias", ar: "الإعلان · التعليم · الإعلام" },

  // experience / services
  "exp.kicker": { en: "Professional experience & CV", fr: "Expérience professionnelle & CV", ar: "الخبرة المهنية والسيرة الذاتية" },
  "exp.title": { en: "Full CV", fr: "CV complet", ar: "السيرة الذاتية الكاملة" },
  "exp.intro": { en: "Production partner for communication and marketing agencies and content companies, serving the agency and its clients.", fr: "Partenaire de production pour les agences de communication et de marketing et les sociétés de contenu, au service de l’agence et de ses clients.", ar: "شريك إنتاج لوكالات التواصل والتسويق وشركات المحتوى، لخدمة الوكالة وعملائها." },
  "exp.link": { en: "Full experience & CV", fr: "Parcours complet & CV", ar: "الخبرة الكاملة والسيرة الذاتية" },
  "svc.kicker": { en: "Services — available now", fr: "Services — disponibles", ar: "الخدمات — متاحة الآن" },
  "svc.title": { en: "What I can do for you today", fr: "Ce que je peux faire pour vous aujourd’hui", ar: "ما يمكنني تقديمه لك اليوم" },


  // work
  "work.kicker": { en: "Portfolio", fr: "Portfolio", ar: "معرض الأعمال" },
  "work.title": { en: "Selected work", fr: "Projets choisis", ar: "أعمال مختارة" },
  "work.note": { en: "{n} pieces in five categories. Pick one to open its page.", fr: "{n} réalisations en cinq catégories. Choisissez-en une pour ouvrir sa page.", ar: "{n} عملًا في خمسة أقسام. اختر قسمًا لفتح صفحته." },
  "work.tabsLabel": { en: "Portfolio categories", fr: "Catégories du portfolio", ar: "أقسام معرض الأعمال" },
  "work.tabReels": { en: "Reels", fr: "Reels", ar: "الريلز" },
  "work.tabMotion": { en: "2D Animation", fr: "Animation 2D", ar: "الرسوم المتحركة 2D" },
  "work.tabYoutube": { en: "YouTube Editing", fr: "Montage YouTube", ar: "مونتاج يوتيوب" },
  "work.tabDesign": { en: "Graphic Design", fr: "Design graphique", ar: "التصميم الجرافيكي" },
  "work.introReels": { en: "Short-form vertical edits for social media and personal brands. Press play to watch here.", fr: "Des montages verticaux courts pour les réseaux sociaux et les marques personnelles. Lancez la lecture ici même.", ar: "مونتاج عمودي قصير للسوشيال ميديا والعلامات الشخصية. اضغط للتشغيل هنا مباشرة." },
  "work.introYoutube": { en: "Long-form edits for YouTube channels and educational content. Press play to watch here.", fr: "Des montages longs pour chaînes YouTube et contenus éducatifs. Lancez la lecture ici même.", ar: "مونتاج الفيديوهات الطويلة لقنوات يوتيوب والمحتوى التعليمي. اضغط للتشغيل هنا مباشرة." },
  "work.introMotion": { en: "Explanatory and promotional 2D animation.", fr: "Animation 2D explicative et promotionnelle.", ar: "رسوم متحركة ثنائية الأبعاد توضيحية وترويجية." },
  "work.seeFeatured": { en: "See the featured Ministry of Health project", fr: "Voir le projet phare du Ministère de la Santé", ar: "شاهد مشروع وزارة الصحة المميز" },
  "work.introDesign": { en: "Social media visuals. Open a project to browse every design in a full-screen gallery.", fr: "Visuels pour les réseaux sociaux. Ouvrez un projet pour parcourir chaque design en plein écran.", ar: "تصاميم لمواقع التواصل الاجتماعي. افتح المشروع لتصفّح كل التصاميم في معرض بملء الشاشة." },
  "work.viewAll": { en: "View all {n}", fr: "Voir les {n}", ar: "عرض الكل ({n})" },
  "work.designCount": { en: "{n} designs", fr: "{n} designs", ar: "{n} تصميمًا" },
  "work.openProject": { en: "Open project", fr: "Ouvrir le projet", ar: "افتح المشروع" },
  "pv.back": { en: "Back to portfolio", fr: "Retour au portfolio", ar: "العودة إلى الأعمال" },
  "pv.close": { en: "Close project", fr: "Fermer le projet", ar: "إغلاق المشروع" },
  "pv.prev": { en: "Previous design", fr: "Design précédent", ar: "التصميم السابق" },
  "pv.next": { en: "Next design", fr: "Design suivant", ar: "التصميم التالي" },
  "pv.behance": { en: "View on Behance", fr: "Voir sur Behance", ar: "شاهد على Behance" },
  "pv.thumbs": { en: "All designs in this project", fr: "Tous les designs du projet", ar: "كل تصاميم المشروع" },
  "pv.scrollHint": { en: "scroll to view each design", fr: "faites défiler pour voir chaque design", ar: "مرّر لمشاهدة كل تصميم" },
  "pv.end": { en: "You have seen every design in this project.", fr: "Vous avez vu tous les designs de ce projet.", ar: "شاهدت كل تصاميم هذا المشروع." },
  "pv.imageAlt": { en: "{project} — design {n} of {total}", fr: "{project} — design {n} sur {total}", ar: "{project} — التصميم {n} من {total}" },
  "work.examples": { en: "{n} examples", fr: "{n} exemples", ar: "{n} أعمال" },
  "work.open": { en: "Open category", fr: "Ouvrir la catégorie", ar: "افتح القسم" },
  "work.soon": { en: "Projects coming soon", fr: "Projets bientôt en ligne", ar: "الأعمال قريبًا" },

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
  "video.local": { en: "Video", fr: "Vidéo", ar: "فيديو" },
  "video.errorLocal": { en: "This video couldn’t play here. Please try again later.", fr: "Cette vidéo n’a pas pu être lue ici. Réessayez plus tard.", ar: "تعذّر تشغيل هذا الفيديو هنا. حاول مرة أخرى لاحقًا." },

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
  "cat.back": { en: "Back to portfolio", fr: "Retour au portfolio", ar: "العودة إلى معرض الأعمال" },
  "cat.empty": { en: "Projects for this category are being prepared and will appear here soon.", fr: "Les projets de cette catégorie sont en préparation et apparaîtront bientôt ici.", ar: "يجري تجهيز أعمال هذا القسم وستظهر هنا قريبًا." },
  "cat.leadLocal": { en: "{n} projects — press play to watch them right here.", fr: "{n} projets — appuyez sur lecture pour les regarder ici même.", ar: "{n} أعمال — اضغط تشغيل لمشاهدتها هنا مباشرة." },
  "cat.leadDesign": { en: "{n} designs — open a project to browse them in a full-screen gallery.", fr: "{n} designs — ouvrez un projet pour les parcourir en plein écran.", ar: "{n} تصميمًا — افتح المشروع لتصفّحها بملء الشاشة." },

  // testimonials & reviews
  "rev.kicker": { en: "Client reviews", fr: "Avis clients", ar: "آراء العملاء" },
  "rev.title": { en: "In their words", fr: "Avec leurs mots", ar: "بكلماتهم" },
  "rev.client": { en: "Client", fr: "Client", ar: "عميل" },
  "rev.average": { en: "Average rating", fr: "Note moyenne", ar: "متوسط التقييم" },
  "rev.basedOn": { en: "Based on {n} reviews", fr: "Basé sur {n} avis", ar: "بناءً على {n} تقييمات" },
  "rev.basedOn1": { en: "Based on 1 review", fr: "Basé sur 1 avis", ar: "بناءً على تقييم واحد" },
  "rev.none": { en: "No reviews published yet — be the first to share your experience.", fr: "Aucun avis publié pour l’instant — soyez le premier à partager votre expérience.", ar: "لا توجد تقييمات منشورة بعد — كن أول من يشارك تجربته." },
  "rev.outOf": { en: "{v} out of 5 stars", fr: "{v} sur 5 étoiles", ar: "{v} من 5 نجوم" },
  "rev.stars": { en: "{n} stars", fr: "{n} étoiles", ar: "{n} نجوم" },
  "rev.translatedFrom": { en: "Translated from {lang}", fr: "Traduit de l’{lang}", ar: "مترجم من {lang}" },
  "rev.showOriginal": { en: "Show original", fr: "Voir l’original", ar: "عرض النص الأصلي" },
  "rev.showTranslation": { en: "Show translation", fr: "Voir la traduction", ar: "عرض الترجمة" },
  "rev.service": { en: "Service", fr: "Service", ar: "الخدمة" },
  "rev.write": { en: "Write a review", fr: "Laisser un avis", ar: "اكتب تقييمك" },
  "rev.loadError": { en: "Reviews couldn’t be loaded right now.", fr: "Les avis n’ont pas pu être chargés pour le moment.", ar: "تعذّر تحميل التقييمات حاليًا." },
  "rev.notOpen": { en: "Public reviews are temporarily unavailable. Please check back soon.", fr: "Les avis publics sont temporairement indisponibles. Revenez bientôt.", ar: "التقييمات العامة غير متاحة مؤقتًا. يرجى العودة لاحقًا." },
  "rev.more": { en: "Show more reviews", fr: "Afficher plus d’avis", ar: "عرض المزيد من التقييمات" },
  "lang.en": { en: "English", fr: "anglais", ar: "الإنجليزية" },
  "lang.fr": { en: "French", fr: "français", ar: "الفرنسية" },
  "lang.ar": { en: "Arabic", fr: "arabe", ar: "العربية" },

  // review form
  "rf.title": { en: "Share your experience", fr: "Partagez votre expérience", ar: "شارك تجربتك" },
  "rf.intro": { en: "No account needed. Your review is published on this page right away. You can write in Arabic, French or English.", fr: "Aucun compte nécessaire. Votre avis est publié sur cette page immédiatement. Vous pouvez écrire en arabe, en français ou en anglais.", ar: "لا حاجة لإنشاء حساب. يُنشر تقييمك في هذه الصفحة مباشرة. يمكنك الكتابة بالعربية أو الفرنسية أو الإنجليزية." },
  "rf.close": { en: "Close", fr: "Fermer", ar: "إغلاق" },
  "rf.errFast": { en: "Please take a moment to review your text, then send it again.", fr: "Prenez un instant pour relire votre texte, puis renvoyez-le.", ar: "يرجى أخذ لحظة لمراجعة نصك ثم إرساله مرة أخرى." },
  "rf.name": { en: "Name", fr: "Nom", ar: "الاسم" },
  "rf.company": { en: "Company or professional title", fr: "Entreprise ou titre professionnel", ar: "الشركة أو المسمى المهني" },
  "rf.optional": { en: "optional", fr: "facultatif", ar: "اختياري" },
  "rf.rating": { en: "Your rating", fr: "Votre note", ar: "تقييمك" },
  "rf.ratingHint": { en: "Optional: click a star or use the arrow keys (0 to 5). Click the same star again to clear.", fr: "Facultatif : cliquez sur une étoile ou utilisez les flèches (0 à 5). Recliquez pour effacer.", ar: "اختياري: اضغط على نجمة أو استخدم الأسهم (من 0 إلى 5). اضغط على النجمة نفسها مرة أخرى للمسح." },
  "rf.clearRating": { en: "No rating", fr: "Sans note", ar: "بدون تقييم" },
  "rf.ratingNone": { en: "Not rated yet", fr: "Pas encore noté", ar: "لم يتم التقييم بعد" },
  "rf.service": { en: "Service received", fr: "Service reçu", ar: "الخدمة المقدَّمة" },
  "rf.servicePick": { en: "Select a service (optional)", fr: "Choisir un service (facultatif)", ar: "اختر خدمة (اختياري)" },
  "rf.other": { en: "Other", fr: "Autre", ar: "أخرى" },
  "rf.review": { en: "Your review", fr: "Votre avis", ar: "تقييمك المكتوب" },
  "rf.submit": { en: "Submit review", fr: "Envoyer l’avis", ar: "إرسال التقييم" },
  "rf.sending": { en: "Sending…", fr: "Envoi…", ar: "جارٍ الإرسال…" },
  "rf.cancel": { en: "Cancel", fr: "Annuler", ar: "إلغاء" },
  "rf.success": { en: "Thank you! Your review has been published.", fr: "Merci ! Votre avis a été publié.", ar: "شكرًا لك! تم نشر تقييمك." },
  "rf.errRequired": { en: "Please add your name and write your review.", fr: "Veuillez indiquer votre nom et écrire votre avis.", ar: "يرجى كتابة اسمك وكتابة رأيك." },
  "rev.prev": { en: "Previous reviews", fr: "Avis précédents", ar: "التقييمات السابقة" },
  "rev.next": { en: "Next reviews", fr: "Avis suivants", ar: "التقييمات التالية" },
  "rev.navLabel": { en: "Browse reviews", fr: "Parcourir les avis", ar: "تصفّح التقييمات" },
  "rf.errName": { en: "Name must be 2–80 characters.", fr: "Le nom doit contenir entre 2 et 80 caractères.", ar: "يجب أن يتكون الاسم من 2 إلى 80 حرفًا." },
  "rf.errText": { en: "Review must be 10–2000 characters.", fr: "L’avis doit contenir entre 10 et 2000 caractères.", ar: "يجب أن يتكون التقييم من 10 إلى 2000 حرف." },
  "rf.errLinks": { en: "Please remove links from your review.", fr: "Veuillez retirer les liens de votre avis.", ar: "يرجى إزالة الروابط من تقييمك." },
  "rf.errRate": { en: "Too many submissions. Please try again later.", fr: "Trop d’envois. Veuillez réessayer plus tard.", ar: "عدد كبير من المحاولات. يرجى المحاولة لاحقًا." },
  "rf.errNetwork": { en: "Your review couldn’t be sent. Please check your connection and try again.", fr: "Votre avis n’a pas pu être envoyé. Vérifiez votre connexion et réessayez.", ar: "تعذّر إرسال تقييمك. تحقق من اتصالك وحاول مرة أخرى." },
  "rf.errNotOpen": { en: "Reviews are not available yet. Please contact me by email instead.", fr: "Les avis ne sont pas encore disponibles. Contactez-moi plutôt par e-mail.", ar: "التقييمات غير متاحة بعد. يرجى التواصل معي عبر البريد الإلكتروني." },
  "rf.chars": { en: "{n} / 2000", fr: "{n} / 2000", ar: "{n} / 2000" },

  // skills / education / languages
  "faq.kicker": { en: "FAQ", fr: "FAQ", ar: "الأسئلة الشائعة" },
  "faq.title": { en: "Frequently Asked Questions", fr: "Questions fréquentes", ar: "الأسئلة الشائعة" },
  "faq.lead": { en: "Everything you need to know before starting your next project.", fr: "Tout ce qu’il faut savoir avant de lancer votre prochain projet.", ar: "كل ما تحتاج معرفته قبل بدء مشروعك القادم." },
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
  "form.note": { en: "Your message goes straight to my inbox from this page. I usually reply within 24 hours.", fr: "Votre message arrive directement dans ma boîte mail depuis cette page. Je réponds généralement sous 24 heures.", ar: "تصل رسالتك مباشرة إلى بريدي من هذه الصفحة. أرد عادة خلال 24 ساعة." },
  "form.sending": { en: "Sending…", fr: "Envoi…", ar: "جارٍ الإرسال…" },
  "form.success": { en: "Thank you! Your message was sent. I’ll get back to you by email soon.", fr: "Merci ! Votre message a bien été envoyé. Je vous répondrai bientôt par e-mail.", ar: "شكرًا لك! تم إرسال رسالتك. سأرد عليك قريبًا عبر البريد الإلكتروني." },
  "form.errSend": { en: "Your message couldn’t be sent. Please try again, or email me directly.", fr: "Votre message n’a pas pu être envoyé. Réessayez ou écrivez-moi directement par e-mail.", ar: "تعذّر إرسال رسالتك. يرجى المحاولة مرة أخرى أو مراسلتي مباشرة عبر البريد." },
  "form.errDuplicate": { en: "You already sent this message.", fr: "Vous avez déjà envoyé ce message.", ar: "لقد أرسلت هذه الرسالة من قبل." },
  "form.name": { en: "Your name", fr: "Votre nom", ar: "اسمك" },
  "form.email": { en: "Your email", fr: "Votre e-mail", ar: "بريدك الإلكتروني" },
  "form.type": { en: "Project type", fr: "Type de projet", ar: "نوع المشروع" },
  "form.message": { en: "Message", fr: "Message", ar: "الرسالة" },
  "form.submit": { en: "Send message", fr: "Envoyer le message", ar: "إرسال الرسالة" },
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
  "adm.notConfigured": { en: "Supabase is not configured yet. Add your project URL and public key in data/config.js.", fr: "Supabase n’est pas encore configuré. Ajoutez l’URL du projet et la clé publique dans data/config.js.", ar: "لم يتم إعداد Supabase بعد. أضف رابط المشروع والمفتاح العام في data/config.js." },
  "adm.pending": { en: "Awaiting", fr: "En attente", ar: "بانتظار المراجعة" },
  "adm.approved": { en: "Published", fr: "Publiés", ar: "منشورة" },
  "adm.rejected": { en: "Hidden", fr: "Masqués", ar: "مخفية" },
  "adm.all": { en: "All", fr: "Tous", ar: "الكل" },
  "adm.approve": { en: "Publish", fr: "Publier", ar: "نشر" },
  "adm.reject": { en: "Hide", fr: "Masquer", ar: "إخفاء" },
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
