/**
 * "My Creative Process" — Yassine's real workflow, seven steps (en / fr / ar).
 * Detailed conditions live in `terms` (shown in an expandable section under the timeline).
 * No prices here on purpose: every extra fee is agreed with the client individually.
 */
export const process = [
  {
    icon: "call",
    title: { en: "Discovery Call", fr: "Appel découverte", ar: "مكالمة التعارف" },
    text: {
      en: "An online meeting on Zoom or Google Meet to understand your project and agree on the creative direction.",
      fr: "Une réunion en ligne sur Zoom ou Google Meet pour comprendre votre projet et fixer la direction créative.",
      ar: "اجتماع أونلاين عبر Zoom أو Google Meet لفهم مشروعك والاتفاق على التوجه الإبداعي.",
    },
    points: {
      en: ["Your project and objectives", "Ideas and expectations", "Target audience", "Visual references and examples", "Creative direction"],
      fr: ["Votre projet et vos objectifs", "Idées et attentes", "Public cible", "Références visuelles et exemples", "Direction créative"],
      ar: ["مشروعك وأهدافه", "أفكارك وتوقعاتك", "الجمهور المستهدف", "المراجع والأمثلة البصرية", "التوجه الإبداعي"],
    },
  },
  {
    icon: "edit",
    title: { en: "Planning & Scriptwriting", fr: "Planification & script", ar: "التخطيط وكتابة السكريبت" },
    text: {
      en: "Starting from an idea? I develop the concept and write the script with you. Footage already recorded? You send the files and we prepare the project. The script and creative direction are approved before production.",
      fr: "Vous partez d’une idée ? Je développe le concept et j’écris le script avec vous. Les images sont déjà tournées ? Vous envoyez les fichiers et nous préparons le projet. Le script et la direction créative sont validés avant la production.",
      ar: "تبدأ من فكرة؟ أطوّر المفهوم وأكتب السكريبت معك. المادة مصوّرة مسبقًا؟ ترسل الملفات ونجهّز المشروع. تتم الموافقة على السكريبت والتوجه الإبداعي قبل بدء الإنتاج.",
    },
  },
  {
    icon: "check",
    title: { en: "Confirmation & 50% Deposit", fr: "Confirmation & acompte de 50 %", ar: "التأكيد ودفعة 50%" },
    text: {
      en: "We confirm the scope, price, timeline, deliverables and formats, and any extra requirements. Production starts once the 50% deposit and all materials are received.",
      fr: "Nous confirmons le périmètre, le prix, le délai, les livrables, les formats et les besoins supplémentaires. La production démarre à réception de l’acompte de 50 % et de tous les éléments.",
      ar: "نؤكد نطاق العمل والسعر والمدة والملفات المسلّمة والصيغ وأي متطلبات إضافية. يبدأ الإنتاج بعد استلام دفعة 50% وجميع المواد المطلوبة.",
    },
  },
  {
    icon: "film",
    title: { en: "Creative Production", fr: "Production créative", ar: "الإنتاج الإبداعي" },
    text: {
      en: "I produce the agreed work with the right tools: video editing, motion graphics and graphic design.",
      fr: "Je réalise le travail convenu avec les bons outils : montage vidéo, motion design et design graphique.",
      ar: "أنفّذ العمل المتفق عليه بالأدوات المناسبة: المونتاج، والموشن جرافيك، والتصميم الجرافيكي.",
    },
  },
  {
    icon: "eye",
    title: { en: "First Preview", fr: "Première version", ar: "النسخة الأولى" },
    text: {
      en: "You receive the first version, review the complete work and send all your changes together in one consolidated message.",
      fr: "Vous recevez la première version, vous relisez l’ensemble du travail et vous envoyez toutes vos modifications en un seul message.",
      ar: "تستلم النسخة الأولى، تراجع العمل كاملًا، وترسل كل التعديلات مجمّعة في رسالة واحدة.",
    },
  },
  {
    icon: "refresh",
    title: { en: "Two Revision Rounds", fr: "Deux séries de retouches", ar: "جولتان من التعديلات" },
    text: {
      en: "Round 1: I apply all your initial feedback. Round 2: you review the update and send your final consolidated feedback. Extra rounds, major direction changes or work outside the agreement are quoted separately.",
      fr: "Série 1 : j’applique tous vos premiers retours. Série 2 : vous relisez la mise à jour et envoyez vos retours finaux regroupés. Les séries supplémentaires, les changements majeurs de direction ou le travail hors accord font l’objet d’un devis séparé.",
      ar: "الجولة 1: أطبّق كل ملاحظاتك الأولى. الجولة 2: تراجع النسخة المحدّثة وترسل ملاحظاتك النهائية مجمّعة. الجولات الإضافية أو التغييرات الكبيرة في التوجه أو أي عمل خارج الاتفاق يُسعَّر بشكل منفصل.",
    },
  },
  {
    icon: "download",
    title: { en: "Final Delivery", fr: "Livraison finale", ar: "التسليم النهائي" },
    text: {
      en: "After final approval, the remaining 50% is paid and the agreed final files are delivered. Project files are kept for 45 days after delivery.",
      fr: "Après validation finale, les 50 % restants sont réglés et les fichiers finaux convenus sont livrés. Les fichiers du projet sont conservés 45 jours après la livraison.",
      ar: "بعد الموافقة النهائية تُدفع الـ50% المتبقية وتُسلَّم الملفات النهائية المتفق عليها. تُحفَظ ملفات المشروع لمدة 45 يومًا بعد التسليم.",
    },
  },
];

/** Project terms (expandable). Each item: title + paragraphs (and optional bullet list). */
export const terms = [
  {
    id: "publication",
    title: { en: "Portfolio & social media publication", fr: "Publication portfolio & réseaux sociaux", ar: "النشر في معرض الأعمال ووسائل التواصل" },
    body: {
      en: [
        "At the first discussion I ask for two separate permissions, and both are recorded in the project agreement:",
        "Permission for one does not include the other. A client may allow one, the other, both or neither.",
        "If you refuse one or both, an additional non-publication (confidentiality) fee applies, because I lose the chance to use that work to promote my services. The fee depends on the project and the restrictions, and is agreed before production starts.",
        "I never publish anything beyond the permissions you have explicitly given.",
      ],
      fr: [
        "Dès le premier échange, je demande deux autorisations distinctes, toutes deux consignées dans l’accord de projet :",
        "L’une n’implique pas l’autre. Un client peut accepter l’une, l’autre, les deux ou aucune.",
        "Si vous refusez l’une ou les deux, des frais de non-publication (confidentialité) s’appliquent, car je perds la possibilité d’utiliser ce travail pour promouvoir mes services. Ces frais dépendent du projet et des restrictions, et sont convenus avant le début de la production.",
        "Je ne publie jamais au-delà des autorisations que vous avez explicitement accordées.",
      ],
      ar: [
        "في أول نقاش أطلب إذنين منفصلين، ويُسجَّل كلاهما في اتفاق المشروع:",
        "الموافقة على أحدهما لا تعني الموافقة على الآخر. يمكن للعميل أن يوافق على أحدهما أو كليهما أو يرفضهما معًا.",
        "إذا رفضت أحدهما أو كليهما تُضاف رسوم عدم نشر (سرّية)، لأنني أفقد فرصة استخدام هذا العمل للترويج لخدماتي. تختلف الرسوم حسب المشروع والقيود المطلوبة، ويُتفق عليها قبل بدء الإنتاج.",
        "لا أنشر أبدًا أي شيء يتجاوز الأذونات التي منحتها صراحة.",
      ],
    },
    list: {
      en: ["Portfolio permission: showing the finished project on my website and professional portfolio.", "Social media permission: publishing the project, selected clips or excerpts on my professional social media accounts."],
      fr: ["Autorisation portfolio : présenter le projet fini sur mon site et mon portfolio professionnel.", "Autorisation réseaux sociaux : publier le projet, des extraits ou des passages choisis sur mes comptes professionnels."],
      ar: ["إذن معرض الأعمال: عرض المشروع النهائي على موقعي ومعرض أعمالي المهني.", "إذن وسائل التواصل: نشر المشروع أو مقاطع مختارة منه على حساباتي المهنية في وسائل التواصل."],
    },
  },
  {
    id: "source",
    title: { en: "Original editable source files", fr: "Fichiers sources modifiables", ar: "الملفات المصدرية القابلة للتعديل" },
    body: {
      en: [
        "The agreed service includes the final exported files. Original editable files (Premiere Pro or After Effects projects, Photoshop or other design files) are not included automatically.",
        "If you need them, ask before production starts. They are an additional paid service; the price depends on the project, the preparation needed, its complexity and any third-party asset licences.",
      ],
      fr: [
        "Le service convenu comprend les fichiers finaux exportés. Les fichiers sources modifiables (projets Premiere Pro ou After Effects, fichiers Photoshop ou autres) ne sont pas inclus automatiquement.",
        "Si vous en avez besoin, demandez-les avant le début de la production. Il s’agit d’un service payant supplémentaire ; le prix dépend du projet, de la préparation, de la complexité et des licences des éléments tiers.",
      ],
      ar: [
        "تشمل الخدمة المتفق عليها الملفات النهائية المُصدَّرة. أما الملفات المصدرية القابلة للتعديل (مشاريع Premiere Pro أو After Effects، أو ملفات Photoshop وغيرها) فلا تُسلَّم تلقائيًا.",
        "إذا احتجتها فاطلبها قبل بدء الإنتاج. هي خدمة إضافية مدفوعة، ويعتمد سعرها على المشروع والتحضير المطلوب ودرجة التعقيد وتراخيص العناصر الخارجية.",
      ],
    },
  },
  {
    id: "formats",
    title: { en: "Additional formats & dimensions", fr: "Formats & dimensions supplémentaires", ar: "صيغ ومقاسات إضافية" },
    body: {
      en: [
        "All formats are agreed before production, for example Instagram Reels 9:16, YouTube 16:9 or square 1:1.",
        "Each adaptation can require new compositions, animation adjustments, editing and rendering, so formats outside the original agreement are priced separately.",
      ],
      fr: [
        "Tous les formats sont convenus avant la production, par exemple Reels Instagram 9:16, YouTube 16:9 ou carré 1:1.",
        "Chaque adaptation peut demander de nouvelles compositions, des ajustements d’animation, du montage et un nouveau rendu : les formats hors accord initial sont donc facturés à part.",
      ],
      ar: [
        "يُتفق على جميع الصيغ قبل الإنتاج، مثل ريلز إنستغرام 9:16 أو يوتيوب 16:9 أو المربّع 1:1.",
        "قد يتطلب كل تكييف تركيبات جديدة وتعديلات في التحريك ومونتاجًا وتصديرًا جديدًا، لذلك تُسعَّر الصيغ غير المتفق عليها في البداية بشكل منفصل.",
      ],
    },
  },
  {
    id: "retention",
    title: { en: "Project file retention", fr: "Conservation des fichiers", ar: "الاحتفاظ بملفات المشروع" },
    body: {
      en: ["Project files are kept for 45 days after final delivery. After that, they may no longer be available. Longer storage can be agreed separately."],
      fr: ["Les fichiers du projet sont conservés 45 jours après la livraison finale. Au-delà, leur disponibilité n’est plus garantie. Un stockage plus long peut être convenu séparément."],
      ar: ["تُحفَظ ملفات المشروع لمدة 45 يومًا بعد التسليم النهائي، وبعدها لا يُضمَن توفرها. يمكن الاتفاق على مدة تخزين أطول بشكل منفصل."],
    },
  },
  {
    id: "delays",
    title: { en: "Feedback & delays", fr: "Retours & délais", ar: "الملاحظات والتأخير" },
    body: {
      en: ["Delays in sending footage, materials, approvals or feedback can move the agreed delivery date."],
      fr: ["Un retard dans l’envoi des images, des éléments, des validations ou des retours peut décaler la date de livraison convenue."],
      ar: ["أي تأخير في إرسال المواد المصوّرة أو الملفات أو الموافقات أو الملاحظات قد يؤخّر موعد التسليم المتفق عليه."],
    },
  },
  {
    id: "approved",
    title: { en: "Approved concepts", fr: "Concepts validés", ar: "المفاهيم المعتمدة" },
    body: {
      en: ["Major changes to an approved concept, script or creative direction are outside the normal revisions and may need a new quote."],
      fr: ["Les changements majeurs d’un concept, d’un script ou d’une direction créative déjà validés sortent des retouches normales et peuvent nécessiter un nouveau devis."],
      ar: ["التغييرات الكبيرة على مفهوم أو سكريبت أو توجه إبداعي تمت الموافقة عليه تقع خارج التعديلات العادية وقد تتطلب عرض سعر جديد."],
    },
  },
  {
    id: "payment",
    title: { en: "Payment structure", fr: "Modalités de paiement", ar: "طريقة الدفع" },
    body: {
      en: ["50% deposit before production. The remaining 50% after final approval and before final delivery. Any extra fee is agreed with you individually; there are no hidden charges."],
      fr: ["50 % d’acompte avant la production. Les 50 % restants après la validation finale et avant la livraison. Tout supplément est convenu avec vous individuellement ; aucun frais caché."],
      ar: ["دفعة 50% قبل الإنتاج، و50% المتبقية بعد الموافقة النهائية وقبل التسليم. أي رسوم إضافية يُتفق عليها معك بشكل فردي، دون أي رسوم خفية."],
    },
  },
];
