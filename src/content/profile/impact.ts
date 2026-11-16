import type {
  CommunityInitiative,
  ImpactGalleryItem,
  SelectedProject,
  VerifiedTestimonial,
} from "@/types";

/**
 * Event & Workshop Photography Slots
 * Uses honest, clearly identifiable placeholders until real photographs are uploaded to `public/images/impact/`.
 */
export const impactGalleryItems: ImpactGalleryItem[] = [
  {
    id: "workshop-hands-on",
    imagePath: null,
    isPlaceholder: true,
    assetHint: "public/images/impact/workshop-01.jpg",
    category: {
      en: "Hands-On Workshop",
      ar: "ورشة عمل تطبيقية",
    },
    title: {
      en: "Practical Generative AI Training Session",
      ar: "جلسة تدريب عملي على الذكاء الاصطناعي التوليدي",
    },
    description: {
      en: "Reserved slot for an authentic photograph from a live student or educator workshop.",
      ar: "مساحة مخصصة لصورة حقيقية موثّقة من إحدى ورش التدريب العملي.",
    },
  },
  {
    id: "campus-session",
    imagePath: null,
    isPlaceholder: true,
    assetHint: "public/images/impact/campus-02.jpg",
    category: {
      en: "Campus Community",
      ar: "مجتمع طلابي جامعي",
    },
    title: {
      en: "Student Tech & AI Community Activity",
      ar: "لقاء مجتمعي طلابي حول مهارات الذكاء الاصطناعي",
    },
    description: {
      en: "Reserved slot for real event photography from university community sessions.",
      ar: "مساحة مخصصة لصورة حقيقية من الفعاليات واللقاءات الطلابية الجامعية.",
    },
  },
  {
    id: "educator-roundtable",
    imagePath: null,
    isPlaceholder: true,
    assetHint: "public/images/impact/educators-03.jpg",
    category: {
      en: "Educator Enablement",
      ar: "تمكين المعلمين",
    },
    title: {
      en: "AI Workflows for Teaching & Lesson Design",
      ar: "مسارات عمل الذكاء الاصطناعي للتدريس وتصميم الدروس",
    },
    description: {
      en: "Reserved slot for verified photography from teacher and faculty training.",
      ar: "مساحة مخصصة لصورة حقيقية من جلسات تدريب المعلمين وأعضاء هيئة التدريس.",
    },
  },
  {
    id: "speaking-engagement",
    imagePath: null,
    isPlaceholder: true,
    assetHint: "public/images/impact/speaking-04.jpg",
    category: {
      en: "Speaking & Sharing",
      ar: "تحدث ومشاركة معرفية",
    },
    title: {
      en: "Making AI Practical in Academic Settings",
      ar: "تبسيط تطبيقات الذكاء الاصطناعي في البيئة الأكاديمية",
    },
    description: {
      en: "Reserved slot for real speaking or seminar photography.",
      ar: "مساحة مخصصة لصورة حقيقية من الندوات والمشاركات التعليمية.",
    },
  },
];

/**
 * Verified Testimonials from real students and workshop attendees
 * Authentic screenshots preserved in `public/images/feedback/`.
 */
export const verifiedTestimonials: VerifiedTestimonial[] = [
  {
    id: "rawan-walled",
    verified: true,
    authorName: {
      ar: "روان وليد",
      en: "Rawan Walled",
    },
    authorRole: {
      ar: "مشارِكة في ورشة عمل الذكاء الاصطناعي",
      en: "AI Workshop Participant",
    },
    badge: {
      ar: "تفكير تحليلي وطريقة شرح ممتعة",
      en: "Analytical Thinking & Engaging Delivery",
    },
    source: "chat",
    tag: "university",
    imagePath: "/images/feedback/feedback-rawan.png",
    quote: {
      ar: "كانت سيشن مميزة جداً واستمتعت بكل جزء فيها، وطريقة شرح حضرتك وتوصيل المعلومة كانت ممتعة ومفيدة. السيشن فتحت لينا زوايا تفكير جديدة والأهم إنها شجعتنا نفكر ونحلل مش مجرد نستقبل معلومات، شكراً على الوقت والمجهود المبذول.",
      en: "It was an exceptional session and I enjoyed every part of it. The explanation and delivery were both engaging and insightful. It opened new perspectives for us and, most importantly, encouraged us to think critically and analyze rather than just passively absorb information. Thank you for the dedication and effort.",
    },
  },
  {
    id: "genai-bootcamp-linkedin",
    verified: true,
    authorName: {
      ar: "مشارك في معسكر الذكاء الاصطناعي التوليدي",
      en: "GenAI Bootcamp Participant",
    },
    authorRole: {
      ar: "تقييم موثّق على LinkedIn — معسكر GenAI",
      en: "Verified LinkedIn Review — GenAI Bootcamp",
    },
    badge: {
      ar: "أدوات متقدمة وإنتاجية فائقة (NotebookLM, Claude, ElevenLabs)",
      en: "NotebookLM, Claude, Grok, ElevenLabs & Gamma",
    },
    source: "linkedin",
    tag: "bootcamp",
    imagePath: "/images/feedback/feedback-bootcamp-linkedin.jpg",
    quote: {
      ar: "أنهيت للتو يوماً ثالثاً مذهلاً في معسكر الذكاء الاصطناعي التوليدي! كان اليوم مخصصاً بالكامل لأدوات الذكاء الاصطناعي لرفع الإنتاجية والكفاءة لأقصى حد. واحدة من الأدوات المدهشة كانت NotebookLM، اعتقدت أنني أعرفها جيداً، لكن بعد جلسة اليوم أدركت أنني كنت ألمس السطح فقط. اكتشاف الإمكانيات الكاملة كان مبهراً جداً. تعمقنا أيضاً في أدوات Claude وGrok وElevenLabs وGamma وغيرها الكثير. أشعر بالإلهام والاستعداد لتطبيق هذه الأدوات عملياً. شكراً للمدرب يحيى محمد على هذه الجلسة الرائعة والمكثفة! 💫🩷",
      en: "Just finished an incredible third day at the GenAI Bootcamp! Today was all about AI for productivity and how it can maximize our efficiency. One of the amazing tools was NotebookLM. I thought I knew the tool, but after today's session, I realized I was only scratching the surface. Learning about its full potential was so impressive for me. We also dove into Claude, Grok, ElevenLabs, Gamma and more useful tools. Feeling inspired and ready to put these tools to work. Thanks to The instructor Yehia Mohammed for such an amazing and intensive session! 💫🩷",
    },
  },
  {
    id: "shahd-mohamed",
    verified: true,
    authorName: {
      ar: "شهد محمد",
      en: "Shahd Mohamed",
    },
    authorRole: {
      ar: "طالبة جامعية",
      en: "University Student",
    },
    badge: {
      ar: "وضوح المفاهيم وإزالة اللبس الأكاديمي",
      en: "Conceptual Clarity & Practical Focus",
    },
    source: "chat",
    tag: "university",
    imagePath: "/images/feedback/feedback-shahd.png",
    quote: {
      ar: "شكراً جداً على المجهود اللي حضرتك بذلته معانا، وحقيقي حضرتك وضّحتلنا حاجات كتير كنا متلخبطين فيها والدكاترة متكلموش فيها.",
      en: "Thank you so much for the tremendous effort you put in with us. You truly clarified so many concepts we were confused about that university professors had never addressed.",
    },
  },
  {
    id: "marina-hany",
    verified: true,
    authorName: {
      ar: "مارينا هاني",
      en: "Marina Hany",
    },
    authorRole: {
      ar: "مشارِكة في ورشة العمل",
      en: "Workshop Attendee",
    },
    badge: {
      ar: "ثراء المصادر وتطبيق فوري",
      en: "Rich Resources & Practical Insight",
    },
    source: "chat",
    tag: "general",
    imagePath: "/images/feedback/feedback-marina-asmaa.jpg",
    quote: {
      ar: "السيشن بصراحة انهارده كانت مفيدة جداً من حيث المصادر والشرح، بجد شكراً لحضرتك.",
      en: "Honestly, today's session was extremely helpful in terms of practical resources and clear explanations. Thank you so much!",
    },
  },
  {
    id: "asmaa-fathy",
    verified: true,
    authorName: {
      ar: "أسماء فتحي",
      en: "Asmaa Fathy",
    },
    authorRole: {
      ar: "طالبة في المرحلة الثانوية (ثانية ثانوي)",
      en: "High School Student (Grade 11)",
    },
    badge: {
      ar: "تبسيط الذكاء الاصطناعي لطلاب المدارس",
      en: "Accessible AI Literacy for Youth",
    },
    source: "chat",
    tag: "school",
    imagePath: "/images/feedback/feedback-marina-asmaa.jpg",
    quote: {
      ar: "شكراً جداً لحضرتك، أنا لسه تانية ثانوي واستفدت كتير جداً.",
      en: "Thank you so much! I am currently in 11th grade (second year of high school) and I benefited tremendously.",
    },
  },
  {
    id: "omaima-mohamed",
    verified: true,
    authorName: {
      ar: "أميمة محمد",
      en: "Omaima Mohamed",
    },
    authorRole: {
      ar: "مشارِكة في الجلسة التدريبية",
      en: "Training Session Participant",
    },
    badge: {
      ar: "تدريب تطبيقي مميز ومؤثر",
      en: "High Value Hands-On Training",
    },
    source: "chat",
    tag: "general",
    imagePath: "/images/feedback/feedback-omaima.png",
    quote: {
      ar: "ربنا يحفظك يا هندسة، بجد استفدت جداً وسيشن تحفة بجد اللهم بارك، ويحفظك يا هندسة.",
      en: "May God protect you, engineer Yehia! I benefited immensely; it was truly a fantastic session. May God bless you and grant you success.",
    },
  },
];

export const selectedProjects: SelectedProject[] = [
  {
    id: "geno",
    name: "Geno",
    category: {
      en: "GenAI Product Exploration",
      ar: "بناء منتجات ذكاء اصطناعي توليدي",
    },
    summary: {
      en: "A generative AI product exploration focused on turning model capabilities into clear, user-friendly workflows rather than raw chat prompts.",
      ar: "مشروع تطبيقي في مجال الذكاء الاصطناعي التوليدي يركّز على تحويل قدرات النماذج اللغوية إلى مسارات استخدام واضحة وسهلة بعيداً عن التعقيد التقني.",
    },
    focusAreas: {
      en: ["GenAI UX", "Structured Workflows", "Frontend Engineering"],
      ar: ["تجربة مستخدم الذكاء الاصطناعي", "مسارات عمل منظمة", "تطوير الواجهات"],
    },
  },
  {
    id: "spark",
    name: "Spark",
    category: {
      en: "Learning & Productivity Experience",
      ar: "تجربة تعلّم وإنتاجية",
    },
    summary: {
      en: "An interactive digital project designed to help learners organize ideas, maintain momentum, and engage actively with knowledge.",
      ar: "مشروع رقمي تفاعلي يهدف إلى مساعدة المتعلمين على تنظيم الأفكار وبناء خطوات عملية للتفاعل النشط مع المعرفة.",
    },
    focusAreas: {
      en: ["Interactive UI", "Learner Experience", "Modern Web"],
      ar: ["واجهات تفاعلية", "تجربة المتعلّم", "تطبيقات الويب الحديثة"],
    },
  },
  {
    id: "quizzy",
    name: "Quizzy",
    category: {
      en: "EdTech & Active Recall Tool",
      ar: "أداة تعليمية للتقييم والاسترجاع النشط",
    },
    summary: {
      en: "An educational assessment and practice project built around active recall, helping learners test understanding instead of passively reading.",
      ar: "مشروع تعليمي مبني على مبدأ الاسترجاع النشط والاختبارات التفاعلية لمساعدة الطلاب على قياس الفهم الفعلي بدلاً من القراءة السلبية.",
    },
    focusAreas: {
      en: ["Active Recall", "Assessment Design", "EdTech Product"],
      ar: ["الاسترجاع النشط", "تصميم التقييمات", "تقنيات التعليم"],
    },
  },
  {
    id: "ai-trends-pipeline",
    name: "AI Trends Pipeline",
    category: {
      en: "AI Automation & Knowledge Curation",
      ar: "أتمتة الذكاء الاصطناعي ورصد المستجدات",
    },
    summary: {
      en: "An automated pipeline concept for tracking fast-moving AI developments and filtering them into digestible, practical takeaways for learners and builders.",
      ar: "مسار عمل مؤتمت لمتابعة تطورات الذكاء الاصطناعي المتسارعة وتلخيصها في نقاط عملية قابلة للاستفادة للمتعلمين والمهتمين.",
    },
    focusAreas: {
      en: ["AI Automation", "Information Filtering", "Workflow Agents"],
      ar: ["أتمتة المهام", "تنقية المعلومات", "وكلاء الذكاء الاصطناعي"],
    },
  },
];

export const communityInitiatives: CommunityInitiative[] = [
  {
    id: "gdg-on-campus-al-azhar",
    name: {
      en: "GDG on Campus Al-Azhar",
      ar: "مجتمع GDG on Campus بجامعة الأزهر",
    },
    roleContext: {
      en: "Student Tech Community & Peer Learning",
      ar: "مجتمع تقني طلابي وتعلّم تشاركي",
    },
    summary: {
      en: "Contributing to student-centered technical learning environments where university peers explore modern software development, practical AI literacy, and collaborative building.",
      ar: "المساهمة في بيئة تعلّم تقنية طلابية تتيح لطلاب الجامعة استكشاف تطوير البرمجيات الحديثة، ومهارات الذكاء الاصطناعي العملية، والتعلّم التشاركي.",
    },
  },
];
