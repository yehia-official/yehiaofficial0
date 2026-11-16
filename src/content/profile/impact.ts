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
 * Verified Testimonials
 * Keep empty until authentic, permission-granted testimonials are collected.
 * Never populate with fictional names, organizations, or fabricated quotes.
 */
export const verifiedTestimonials: VerifiedTestimonial[] = [];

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
