/**
 * Frequently Asked Questions (en / fr / ar).
 * Each answer is a list of blocks: a string is a paragraph, an array is a bullet list.
 * **text** is shown in bold.
 */
export const faq = [
  {
    q: {
      en: "How much does a video editing project cost?",
      fr: "Combien coûte un projet de montage vidéo ?",
      ar: "كم تكلفة مشروع المونتاج؟",
    },
    a: {
      en: ["The price depends on the type of video, its duration, complexity, and the time required to complete it. Each project is evaluated individually to provide a suitable quotation."],
      fr: ["Le prix dépend du type de vidéo, de sa durée, de sa complexité et du temps nécessaire pour la réaliser. Chaque projet est évalué individuellement afin de proposer un devis adapté."],
      ar: ["يعتمد السعر على نوع الفيديو ومدته ودرجة تعقيده والوقت اللازم لإنجازه. يتم تقييم كل مشروع على حدة لتقديم عرض سعر مناسب."],
    },
  },
  {
    q: {
      en: "How many revisions are included?",
      fr: "Combien de retouches sont incluses ?",
      ar: "كم عدد جولات التعديل المشمولة؟",
    },
    a: {
      en: [
        "Each project includes **2 revision rounds**:",
        [
          "**First Revision:** You review the initial video and provide all your feedback and requested changes in one consolidated list.",
          "**Second Revision:** After applying your feedback, you receive another version for a final round of adjustments.",
        ],
        "Please make sure to include all your notes in each revision round.",
      ],
      fr: [
        "Chaque projet comprend **2 séries de retouches** :",
        [
          "**Première retouche :** vous visionnez la première version et envoyez toutes vos remarques et modifications demandées dans une seule liste regroupée.",
          "**Deuxième retouche :** après l’application de vos remarques, vous recevez une nouvelle version pour une dernière série d’ajustements.",
        ],
        "Veillez à inclure toutes vos remarques à chaque série de retouches.",
      ],
      ar: [
        "يشمل كل مشروع **جولتين من التعديلات**:",
        [
          "**التعديل الأول:** تراجع النسخة الأولى من الفيديو وترسل كل ملاحظاتك والتعديلات المطلوبة في قائمة واحدة مجمّعة.",
          "**التعديل الثاني:** بعد تطبيق ملاحظاتك، تستلم نسخة جديدة لجولة أخيرة من التعديلات.",
        ],
        "يرجى التأكد من إرسال كل ملاحظاتك في كل جولة تعديل.",
      ],
    },
  },
  {
    q: {
      en: "What video formats and sizes do you offer?",
      fr: "Quels formats et dimensions vidéo proposez-vous ?",
      ar: "ما صيغ ومقاسات الفيديو المتاحة؟",
    },
    a: {
      en: [
        "The required video format and dimensions must be agreed upon before production begins.",
        "For example:",
        [
          "**Vertical (9:16):** Instagram Reels, TikTok, and YouTube Shorts.",
          "**Horizontal (16:9):** YouTube videos and standard widescreen content.",
          "**Square (1:1):** Selected social media formats.",
        ],
        "Please specify your preferred format at the beginning of the project.",
      ],
      fr: [
        "Le format et les dimensions de la vidéo doivent être convenus avant le début de la production.",
        "Par exemple :",
        [
          "**Vertical (9:16) :** Reels Instagram, TikTok et YouTube Shorts.",
          "**Horizontal (16:9) :** vidéos YouTube et contenus grand écran standard.",
          "**Carré (1:1) :** certains formats de réseaux sociaux.",
        ],
        "Merci d’indiquer le format souhaité dès le début du projet.",
      ],
      ar: [
        "يجب الاتفاق على صيغة الفيديو ومقاساته قبل بدء الإنتاج.",
        "على سبيل المثال:",
        [
          "**عمودي (9:16):** ريلز إنستغرام وتيك توك ويوتيوب شورتس.",
          "**أفقي (16:9):** فيديوهات يوتيوب والمحتوى العريض القياسي.",
          "**مربع (1:1):** بعض صيغ منصات التواصل الاجتماعي.",
        ],
        "يرجى تحديد الصيغة التي تفضلها في بداية المشروع.",
      ],
    },
  },
  {
    q: {
      en: "Can I receive the original project files?",
      fr: "Puis-je recevoir les fichiers sources du projet ?",
      ar: "هل يمكنني الحصول على ملفات المشروع الأصلية؟",
    },
    a: {
      en: ["Source files can be provided upon prior agreement. This must be discussed before starting the project, as providing editable project files may involve an additional fee depending on the project and its requirements."],
      fr: ["Les fichiers sources peuvent être fournis sur accord préalable. Cela doit être discuté avant le début du projet, car la fourniture de fichiers modifiables peut entraîner des frais supplémentaires selon le projet et ses exigences."],
      ar: ["يمكن تقديم الملفات المصدرية باتفاق مسبق. يجب مناقشة ذلك قبل بدء المشروع، لأن تسليم ملفات المشروع القابلة للتعديل قد يتطلب رسوماً إضافية حسب المشروع ومتطلباته."],
    },
  },
  {
    q: {
      en: "How long will you keep my project files?",
      fr: "Combien de temps conservez-vous les fichiers de mon projet ?",
      ar: "كم مدة احتفاظك بملفات مشروعي؟",
    },
    a: {
      en: [
        "I generally keep project files and related assets for **45 days after final delivery**. After this period, I cannot guarantee their availability or take responsibility for recovering files that are no longer stored.",
        "Please make sure to download and back up all delivered files within this period.",
      ],
      fr: [
        "Je conserve généralement les fichiers du projet et les éléments associés pendant **45 jours après la livraison finale**. Passé ce délai, je ne peux garantir leur disponibilité ni être tenu responsable de la récupération de fichiers qui ne sont plus stockés.",
        "Pensez à télécharger et sauvegarder tous les fichiers livrés pendant cette période.",
      ],
      ar: [
        "أحتفظ عادةً بملفات المشروع والمواد المرتبطة به لمدة **45 يوماً بعد التسليم النهائي**. بعد هذه المدة، لا أضمن توفرها ولا أتحمل مسؤولية استرجاع ملفات لم تعد محفوظة.",
        "يرجى تحميل جميع الملفات المسلّمة وحفظ نسخة احتياطية منها خلال هذه المدة.",
      ],
    },
  },
  {
    q: {
      en: "Can I request changes after the project is completed?",
      fr: "Puis-je demander des modifications après la fin du projet ?",
      ar: "هل يمكنني طلب تعديلات بعد انتهاء المشروع؟",
    },
    a: {
      en: ["The two included revision rounds are intended to finalize the video during the agreed production process. Any additional changes or requests made after project approval and final delivery may require a separate agreement and additional payment."],
      fr: ["Les deux séries de retouches incluses servent à finaliser la vidéo pendant le processus de production convenu. Toute modification ou demande supplémentaire après la validation du projet et la livraison finale peut nécessiter un accord distinct et un paiement supplémentaire."],
      ar: ["جولتا التعديل المشمولتان مخصصتان لإنهاء الفيديو خلال مرحلة الإنتاج المتفق عليها. أي تعديلات أو طلبات إضافية بعد الموافقة على المشروع والتسليم النهائي قد تتطلب اتفاقاً منفصلاً ودفعة إضافية."],
    },
  },
];
