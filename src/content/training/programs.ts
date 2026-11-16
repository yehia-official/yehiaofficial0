import type {
  AudienceSegment,
  SupportedLocale,
  TrainingCategory,
  TrainingProgram,
} from "@/types";

export const trainingCategoryLabels: Record<
  TrainingCategory | "all",
  Record<SupportedLocale, string>
> = {
  all: {
    en: "All Programs",
    ar: "جميع البرامج",
  },
  foundations: {
    en: "AI Foundations",
    ar: "أساسيات الذكاء الاصطناعي",
  },
  prompting: {
    en: "Prompt Engineering",
    ar: "هندسة الأوامر",
  },
  students: {
    en: "University & Students",
    ar: "الطلاب والحياة الجامعية",
  },
  productivity: {
    en: "Productivity & Workflows",
    ar: "الإنتاجية ومسارات العمل",
  },
  educators: {
    en: "Educator Tools",
    ar: "أدوات المعلمين",
  },
  pedagogy: {
    en: "Teaching & Learning",
    ar: "التدريس وتصميم التعلم",
  },
};

const programsData: TrainingProgram[] = [
  // ================= ENGLISH PROGRAMS =================
  {
    slug: "introduction-to-generative-ai",
    locale: "en",
    status: "published",
    isConceptProposal: true,
    category: "foundations",
    audienceKeys: ["students", "educators", "institutions"],
    title: "Introduction to Generative AI",
    description:
      "A clear, jargon-free foundation on how modern generative AI models work, where they excel, where they fail, and how to use them responsibly.",
    longDescription:
      "Designed as an accessible entry point for students, educators, and academic teams, this workshop demystifies Large Language Models and multimodal AI tools. Instead of abstract theory or hype, participants explore real examples, understand hallucinations and bias, and practice evaluating AI output critically.",
    audience: ["Students", "Educators", "Institutional Teams"],
    level: "Beginner",
    duration: "Customizable (2–3 hour workshop or full-day bootcamp)",
    deliveryFormat: "In-person or live interactive online",
    coverImage: "/images/covers/generative-ai.svg",
    learningOutcomes: [
      "Understand how generative AI models process context and generate responses without falling for common misconceptions.",
      "Distinguish high-value tasks (brainstorming, structuring, critique) from high-risk tasks (unverified facts, blind delegation).",
      "Apply a practical verification checklist to spot hallucinations, missing context, and reasoning gaps.",
      "Adopt ethical, privacy-conscious habits when sharing documents or academic materials with AI tools.",
    ],
    topics: [
      "How Large Language Models work in plain language",
      "Capabilities vs. limitations: reasoning, memory, and hallucinations",
      "Overview of text, research, visual, and workflow AI ecosystems",
      "Privacy, academic honesty, and data safety fundamentals",
      "Hands-on lab: transforming vague questions into structured tasks",
    ],
    idealFor: [
      "Universities launching campus-wide AI literacy initiatives",
      "Students and teachers starting their practical AI journey",
      "Schools and academies seeking a responsible baseline across staff",
    ],
  },
  {
    slug: "practical-prompt-engineering",
    locale: "en",
    status: "published",
    isConceptProposal: true,
    category: "prompting",
    audienceKeys: ["students", "educators", "institutions"],
    title: "Practical Prompt Engineering",
    description:
      "Move beyond copy-paste prompt lists and learn repeatable communication frameworks for reliable, high-quality AI collaboration.",
    longDescription:
      "Good prompting is clear thinking made visible. This hands-on program teaches participants how to define context, constraints, examples, evaluation criteria, and iterative feedback loops so AI outputs become genuinely useful in study, teaching, and daily knowledge work.",
    audience: ["Students", "Educators", "Knowledge Workers"],
    level: "Beginner to Intermediate",
    duration: "Customizable (3–4 hour hands-on lab)",
    deliveryFormat: "Interactive workshop with live exercises",
    coverImage: "/images/covers/prompt-engineering.svg",
    learningOutcomes: [
      "Structure prompts using clear role, context, task, constraints, and output-format building blocks.",
      "Use few-shot examples and iterative critique to refine rough drafts into accurate materials.",
      "Turn AI from an answer generator into a Socratic tutor, editor, or devil's advocate.",
      "Build reusable personal prompt templates for recurring academic or teaching tasks.",
    ],
    topics: [
      "Why copy-paste 'magic prompts' fail in real work",
      "The Context–Objective–Constraints–Critique framework",
      "Few-shot prompting: teaching by concrete examples",
      "Iterative refinement and self-critique loops",
      "Building a reusable personal prompt library",
    ],
    idealFor: [
      "Students who want deeper understanding rather than surface answers",
      "Educators designing rubrics, lesson variations, and case studies",
      "Teams aiming to standardize effective AI workflows",
    ],
  },
  {
    slug: "ai-for-university-life",
    locale: "en",
    status: "published",
    isConceptProposal: true,
    category: "students",
    audienceKeys: ["students", "institutions"],
    title: "AI for University Life",
    description:
      "Help university students use AI ethically to comprehend complex lectures, organize research reading, practice active recall, and prepare for projects.",
    longDescription:
      "University students face dense syllabi, unfamiliar academic papers, and tight project timelines. This program shows students how to partner with AI without outsourcing their thinking—focusing on comprehension, active recall testing, literature mapping, project planning, and strict academic integrity.",
    audience: ["University Students", "Student Clubs", "Freshman & Senior Cohorts"],
    level: "Beginner",
    duration: "Customizable (2.5–4 hour workshop)",
    deliveryFormat: "Campus workshop or live virtual cohort",
    coverImage: "/images/covers/university-life.svg",
    learningOutcomes: [
      "Break down difficult lecture concepts using Socratic questioning and step-by-step analogies.",
      "Summarize and interrogate real academic papers you provide—without inventing citations or fake references.",
      "Generate custom active-recall quizzes, flashcards, and oral exam simulations from course notes.",
      "Maintain 100% academic integrity by knowing the clear line between AI learning support and academic misconduct.",
    ],
    topics: [
      "Ethical rules of engagement: learning partner vs. Ghostwriter",
      "Reading dense papers: concept breakdown and terminology mapping",
      "Active recall & spaced practice with AI-generated self-tests",
      "Capstone & graduation project planning, scoping, and debugging",
      "Why you must never trust AI-generated citations—and how to verify sources",
    ],
    idealFor: [
      "University faculties and student affairs programs",
      "Campus tech communities and student initiatives",
      "Undergraduate students across STEM and humanities",
    ],
  },
  {
    slug: "ai-productivity-and-study-workflows",
    locale: "en",
    status: "published",
    isConceptProposal: true,
    category: "productivity",
    audienceKeys: ["students", "educators"],
    title: "AI Productivity & Study Workflows",
    description:
      "Connect note-taking, reading, planning, and light automation into calm, sustainable study and knowledge workflows.",
    longDescription:
      "Switching between ten disconnected AI tools wastes more time than it saves. This program focuses on designing a clean, intentional workflow—from capturing lecture notes and organizing reading synthesis to automating repetitive formatting and weekly review habits.",
    audience: ["Students", "Self-Learners", "Educators"],
    level: "Intermediate",
    duration: "Customizable (3–4 hour workshop)",
    deliveryFormat: "Hands-on workflow lab",
    coverImage: "/images/covers/productivity-workflows.svg",
    learningOutcomes: [
      "Select a minimal, reliable AI tool stack instead of chasing every new tool release.",
      "Transform messy notes and voice reflections into structured study guides and action items.",
      "Design weekly study and project planning sprints supported by AI reflection prompts.",
      "Understand introductory AI automation concepts for organizing knowledge and tracking trends.",
    ],
    topics: [
      "Avoiding 'AI tool fatigue' and choosing purpose-fit tools",
      "Second-brain note organization & synthesis workflows",
      "Turning passive reading into structured study sprints",
      "Intro to lightweight AI automations and workflow pipelines",
      "Live build: crafting your personal weekly learning system",
    ],
    idealFor: [
      "Students balancing coursework, self-study, and projects",
      "Educators managing heavy preparation and administrative workloads",
      "Campus skill-building bootcamps",
    ],
  },
  {
    slug: "ai-tools-for-educators",
    locale: "en",
    status: "published",
    isConceptProposal: true,
    category: "educators",
    audienceKeys: ["educators", "institutions"],
    title: "AI Tools for Educators",
    description:
      "Practical training for teachers, instructors, and faculty to reduce preparation friction, create differentiated materials, and design better assessments.",
    longDescription:
      "Educators are often asked to adapt to AI without practical training time. This workshop equips teachers and instructors with concrete workflows for lesson preparation, multi-level examples, rubric drafting, formative quizzes, and constructive feedback—while keeping the educator's judgment at the center.",
    audience: ["School Teachers", "University Faculty", "Trainers & Instructors"],
    level: "Beginner to Intermediate",
    duration: "Customizable (3-hour workshop or multi-session PD)",
    deliveryFormat: "In-person faculty training or online workshop",
    coverImage: "/images/covers/educators-toolkit.svg",
    learningOutcomes: [
      "Cut routine preparation time on lesson outlines, worksheets, and localized examples.",
      "Adapt existing explanations for varied student proficiency levels and learning contexts.",
      "Draft clear grading rubrics, formative check-ins, and scenario-based questions.",
      "Review and adapt every AI-assisted resource so pedagogical accuracy and tone remain authentic.",
    ],
    topics: [
      "High-impact educator workflows that save hours every week",
      "Lesson planning & generating locally relevant examples",
      "Differentiating reading and practice materials across levels",
      "Drafting rubrics, case studies, and formative question banks",
      "Human-in-the-loop quality control for classroom materials",
    ],
    idealFor: [
      "Schools running teacher professional development days",
      "University departments supporting faculty teaching innovation",
      "Independent trainers and academy instructors",
    ],
  },
  {
    slug: "ai-for-teaching-and-learning",
    locale: "en",
    status: "published",
    isConceptProposal: true,
    category: "pedagogy",
    audienceKeys: ["educators", "institutions"],
    title: "AI for Teaching & Learning",
    description:
      "Rethink learning design, classroom policies, critical thinking assignments, and authentic assessment in an AI-enabled academic world.",
    longDescription:
      "When students have instant access to generative AI, traditional take-home assignments and teaching habits need thoughtful redesign. This strategic yet practical program helps faculty and academic leaders establish clear classroom AI guidelines, design AI-resilient and AI-integrated activities, and foster genuine critical thinking.",
    audience: ["University Faculty", "Academic Leaders", "Curriculum Designers"],
    level: "Intermediate",
    duration: "Customizable (Half-day or full-day institutional program)",
    deliveryFormat: "Interactive seminar & curriculum design studio",
    coverImage: "/images/covers/teaching-learning.svg",
    learningOutcomes: [
      "Establish transparent classroom AI policies (when AI is prohibited, permitted with disclosure, or actively integrated).",
      "Redesign vulnerable assignments to emphasize process, oral defense, contextual reasoning, and critique.",
      "Design guided learning activities where students critique AI mistakes to deepen subject mastery.",
      "Build student AI literacy alongside core disciplinary outcomes.",
    ],
    topics: [
      "How generative AI changes homework, essays, and lab assignments",
      "The traffic-light model for clear classroom AI policies",
      "Designing AI-resilient vs. AI-integrated assessments",
      "Using 'critique the model' exercises to teach critical thinking",
      "Workshop studio: redesigning one real syllabus module",
    ],
    idealFor: [
      "Universities updating academic integrity and teaching guidelines",
      "Curriculum committees and instructional design teams",
      "Schools preparing long-term AI literacy strategies",
    ],
  },

  // ================= ARABIC PROGRAMS =================
  {
    slug: "introduction-to-generative-ai",
    locale: "ar",
    status: "published",
    isConceptProposal: true,
    category: "foundations",
    audienceKeys: ["students", "educators", "institutions"],
    title: "مدخل عملي إلى الذكاء الاصطناعي التوليدي",
    description:
      "تأسيس واضح وبعيد عن التعقيد لفهم كيفية عمل نماذج الذكاء الاصطناعي التوليدي، وأين تتفوق، وأين تخطئ، وكيف نستخدمها بمسؤولية.",
    longDescription:
      "صُمّم هذا البرنامج ليكون نقطة انطلاق عملية وواضحة للطلاب والمعلمين والفرق التعليمية لفهم النماذج اللغوية الكبيرة وأدوات الذكاء الاصطناعي الحديثة. بدلاً من الاكتفاء بالمصطلحات النظرية أو المبالغات التسويقية، يختبر المشاركون أمثلة واقعية، ويتعرفون على أسباب الهلوسة المعلوماتية والتحيز، ويتدربون على تقييم مخرجات الذكاء الاصطناعي بعقلية نقدية.",
    audience: ["الطلاب", "المعلمون والمحاضرون", "الفرق التعليمية"],
    level: "مبتدئ",
    duration: "مرن وقابل للتخصيص (ورشة ٢–٣ ساعات أو يوم تدريبي)",
    deliveryFormat: "حضوري أو تفاعلي مباشر عبر الإنترنت",
    coverImage: "/images/covers/generative-ai.svg",
    learningOutcomes: [
      "فهم آلية عمل نماذج الذكاء الاصطناعي التوليدي بلغة واضحة دون الوقوع في المفاهيم المغلوطة الشائعة.",
      "التمييز بين المهام ذات القيمة العالية (العصف الذهني، التنظيم، المراجعة) والمهام عالية المخاطر (المعلومات غير الموثقة والاعتماد الأعمى).",
      "تطبيق قائمة فحص عملية لاكتشاف الأخطاء المعلوماتية (Hallucinations) ونقص السياق.",
      "تبنّي ممارسات مسؤولة تحافظ على الخصوصية والنزاهة الأكاديمية عند التعامل مع الأدوات الذكية.",
    ],
    topics: [
      "كيف تعمل النماذج اللغوية الكبيرة بلغة مبسطة وواقعية",
      "القدرات مقابل الحدود: الاستنتاج، الذاكرة، والهلوسة المعلوماتية",
      "خريطة أدوات الذكاء الاصطناعي للنصوص والبحث والتنظيم",
      "أساسيات الخصوصية وأمان البيانات والنزاهة الأكاديمية",
      "تطبيق عملي: تحويل الأسئلة العشوائية إلى مهام واضحة ومنظمة",
    ],
    idealFor: [
      "الجامعات الراغبة في إطلاق برامج توعية تأسيسية بالذكاء الاصطناعي",
      "الطلاب والمعلمون في بداية رحلتهم العملية مع الذكاء الاصطناعي",
      "المدارس والأكاديميات الساعية لبناء فهم مشترك ومسؤول لدى كوادرها",
    ],
  },
  {
    slug: "practical-prompt-engineering",
    locale: "ar",
    status: "published",
    isConceptProposal: true,
    category: "prompting",
    audienceKeys: ["students", "educators", "institutions"],
    title: "هندسة الأوامر العملية (Prompt Engineering)",
    description:
      "تجاوز قوائم الأوامر الجاهزة وتعلّم أطر تواصل منهجية للحصول على مخرجات دقيقة وقابلة للتطبيق في الدراسة والتدريس والعمل.",
    longDescription:
      "التعامل الفعّال مع الذكاء الاصطناعي يبدأ من وضوح التفكير وتحديد المطلوب بدقة. يركّز هذا البرنامج التطبيقي على بناء الأوامر عبر تحديد السياق، والقيود، والأمثلة التوضيحية، ومعايير التقييم، وحلقات التحسين المتدرجة لتحويل الذكاء الاصطناعي إلى شريك عمل وتعلّم موثوق.",
    audience: ["الطلاب", "المعلمون والمدربون", "صنّاع المحتوى التعليمي"],
    level: "مبتدئ إلى متوسط",
    duration: "مرن وقابل للتخصيص (٣–٤ ساعات تدريب عملي)",
    deliveryFormat: "ورشة تطبيقية بتدريبات مباشرة",
    coverImage: "/images/covers/prompt-engineering.svg",
    learningOutcomes: [
      "بناء أوامر احترافية تشمل الدور، والسياق، والمهمة، والقيود، وشكل المخرجات المطلوب.",
      "استخدام الأمثلة الموجهة (Few-shot) وحلقات المراجعة لتحويل المسودات الأولية إلى نتائج عالية الجودة.",
      "توظيف الذكاء الاصطناعي كمحاور سقراطي أو مراجع نقدي بدلاً من مجرد مولّد إجابات جاهزة.",
      "تصميم قوالب أوامر شخصية قابلة لإعادة الاستخدام في المهام الأكاديمية والتدريسية المتكررة.",
    ],
    topics: [
      "لماذا تفشل قوائم الأوامر السحرية المنسوخة في المهام الحقيقية؟",
      "إطار العمل العملي: السياق – الهدف – القيود – التقييم",
      "التوجيه بالأمثلة (Few-Shot Prompting) لضبط الأسلوب والجودة",
      "حلقات التحسين المتتالية والمراجعة الذاتية للمخرجات",
      "بناء مكتبة قوالب شخصية مخصصة للدراسة أو التدريس",
    ],
    idealFor: [
      "الطلاب الساعون لفهم أعمق للمقررات بدلاً من الإجابات السطحية",
      "المعلمون الذين يصممون أنشطة صفية، دراسات حالة، ومعايير تقييم",
      "الفرق التعليمية الراغبة في توحيد جودة استخدام الذكاء الاصطناعي",
    ],
  },
  {
    slug: "ai-for-university-life",
    locale: "ar",
    status: "published",
    isConceptProposal: true,
    category: "students",
    audienceKeys: ["students", "institutions"],
    title: "الذكاء الاصطناعي للحياة الجامعية",
    description:
      "دليل عملي وأخلاقي لطلاب الجامعات لاستيعاب المحاضرات المعقدة، تنظيم القراءات البحثية، التدرب بالاسترجاع النشط، وتخطيط المشاريع.",
    longDescription:
      "يواجه طالب الجامعة مقررات مكثفة، وأوراقاً علمية بلغات ومصطلحات دقيقة، وضغطاً مستمراً في المشاريع والاختبارات. يقدّم هذا البرنامج طريقة مسؤولة لاستخدام الذكاء الاصطناعي كمساعد على الفهم والتدريب والتنظيم—مع التشديد الكامل على النزاهة الأكاديمية وعدم استبدال الجهد الفكري للطالب.",
    audience: ["طلاب الجامعات", "الأنشطة والمجتمعات الطلابية", "طلاب السنوات التأسيسية والتخرج"],
    level: "مبتدئ",
    duration: "مرن وقابل للتخصيص (٢.٥–٤ ساعات)",
    deliveryFormat: "ورشة داخل الحرم الجامعي أو بث تفاعلي مباشر",
    coverImage: "/images/covers/university-life.svg",
    learningOutcomes: [
      "تفكيك المفاهيم الجامعية الصعبة باستخدام الحوار السقراطي والأمثلة التوضيحية المتدرجة.",
      "تلخيص ومناقشة الأوراق البحثية الحقيقية التي يرفعها الطالب بنفسه دون اختلاق مراجع وهمية.",
      "توليد اختبارات تدريبية وأسئلة استرجاع نشط ومحاكاة للمناقشات الشفوية انطلاقاً من ملاحظات المحاضرات.",
      "الالتزام التام بالنزاهة الأكاديمية ومعرفة الحد الفاصل بين المساعدة المشروعة والغش الأكاديمي.",
    ],
    topics: [
      "قواعد الاستخدام المسؤول: شريك تعلّم لا كاتب بديل",
      "قراءة الأوراق العلمية: تبسيط المصطلحات وبناء خرائط المفاهيم",
      "المذاكرة بالاسترجاع النشط والاختبارات الذاتية المولّدة ذكياً",
      "تخطيط مشاريع التخرج وتقسيم المهام ومراجعة الأكواد أو الهياكل",
      "لماذا لا يجوز الاعتماد على الذكاء الاصطناعي في جلب المراجع؟ وكيف نتحقق علمياً؟",
    ],
    idealFor: [
      "الكليات وبرامج الإرشاد وتنمية المهارات الجامعية",
      "المبادرات والأندية الطلابية التقنية والعلمية",
      "طلاب المرحلة الجامعية في التخصصات العلمية والإنسانية",
    ],
  },
  {
    slug: "ai-productivity-and-study-workflows",
    locale: "ar",
    status: "published",
    isConceptProposal: true,
    category: "productivity",
    audienceKeys: ["students", "educators"],
    title: "الإنتاجية الذكية ومسارات المذاكرة بالذكاء الاصطناعي",
    description:
      "ربط تدوين الملاحظات، القراءة، التخطيط، والأتمتة البسيطة في منظومة مذاكرة وعمل هادئة ومستدامة بعيداً عن التشتت.",
    longDescription:
      "التنقل العشوائي بين عشرات أدوات الذكاء الاصطناعي يستهلك الوقت بدلاً من توفيره. يركّز هذا البرنامج على بناء مسار عمل واضح ومترابط—من تجميع ملاحظات المحاضرات وتلخيص القراءات، إلى تخطيط الأسابيع الدراسية والتعرف على مبادئ الأتمتة الذكية لتنظيم المعرفة.",
    audience: ["الطلاب", "المتعلمون الذاتيون", "المعلمون"],
    level: "متوسط",
    duration: "مرن وقابل للتخصيص (٣–٤ ساعات)",
    deliveryFormat: "مختبر تطبيقي لبناء مسارات العمل",
    coverImage: "/images/covers/productivity-workflows.svg",
    learningOutcomes: [
      "اختيار حزمة أدوات مركّزة وموثوقة بدلاً من التشتت وراء كل أداة جديدة.",
      "تحويل الملاحظات المتفرقة والأفكار الأولية إلى ملخصات منظمة وخطط عمل قابلة للتنفيذ.",
      "تصميم دورات مذاكرة ومراجعة أسبوعية مدعومة بأوامر تقييم وتخطيط ذكية.",
      "فهم المبادئ الأساسية لأتمتة المهام المعرفية ومتابعة المستجدات بكفاءة.",
    ],
    topics: [
      "التغلب على تشتت الأدوات واختيار الأداة المناسبة للمهمة",
      "تنظيم الملاحظات وبناء قاعدة معرفة شخصية قابلة للبحث",
      "تحويل القراءة السلبية إلى خطوات مذاكرة وتطبيق عملي",
      "مدخل مبسط إلى أتمتة مسارات العمل المعرفية (AI Workflows)",
      "تطبيق عملي: تصميم نظامك الأسبوعي الشخصي للتعلّم والإنجاز",
    ],
    idealFor: [
      "الطلاب الذين يوازنون بين الدراسة الجامعية والتعلّم الذاتي والمشاريع",
      "المعلمون الراغبون في تنظيم التحضير والمهام المتكررة",
      "معسكرات تنمية المهارات الرقمية والمهنية",
    ],
  },
  {
    slug: "ai-tools-for-educators",
    locale: "ar",
    status: "published",
    isConceptProposal: true,
    category: "educators",
    audienceKeys: ["educators", "institutions"],
    title: "أدوات الذكاء الاصطناعي للمعلمين والمحاضرين",
    description:
      "تدريب تطبيقي للمعلمين والمدربين وأعضاء هيئة التدريس لتقليل عبء التحضير الروتيني، وتنويع المحتوى التعليمي، وبناء تقييمات أدق.",
    longDescription:
      "يُطلب من المعلمين اليوم مواكبة الذكاء الاصطناعي دون توفير وقت أو تدريب عملي كافٍ. تمنح هذه الورشة المعلمين والمحاضرين مسارات عمل جاهزة للتطبيق في تحضير الدروس، صياغة أمثلة تناسب مستويات الطلاب المختلفة، بناء سلالم التقييم (Rubrics)، وإعداد الأسئلة التكوينية مع الحفاظ الكامل على بصمة المعلم وخبرته التربوية.",
    audience: ["معلمو المدارس", "أعضاء هيئة التدريس", "المدربون والمحاضرون"],
    level: "مبتدئ إلى متوسط",
    duration: "مرن وقابل للتخصيص (ورشة ٣ ساعات أو برنامج تطوير مهني)",
    deliveryFormat: "تدريب حضوري للهيئة التعليمية أو ورشة تفاعلية عن بُعد",
    coverImage: "/images/covers/educators-toolkit.svg",
    learningOutcomes: [
      "اختصار وقت المهام التحضيرية الروتينية مثل هيكلة الدروس وأوراق العمل والأمثلة التطبيقية.",
      "تكييف الشروحات والأنشطة لتناسب الفروق الفردية ومستويات الطلاب المتنوعة.",
      "صياغة معايير تقييم واضحة (Rubrics) وأسئلة فهم تكوينية ودراسات حالة واقعية.",
      "مراجعة وتدقيق المخرجات تربوياً وعلمياً لضمان الدقة وملاءمة السياق التعليمي.",
    ],
    topics: [
      "أهم مسارات العمل التي توفر ساعات حقيقية من وقت المعلم أسبوعياً",
      "تخطيط الدروس وتوليد أمثلة مرتبطة ببيئة الطالب واهتماماته",
      "تفريد المحتوى وتدرّج الأنشطة حسب مستويات الاستيعاب",
      "بناء بنوك الأسئلة التكوينية وسلالم التقييم الوصفي",
      "دور المعلم المحوري في المراجعة وضبط الجودة التربوية",
    ],
    idealFor: [
      "المدارس ضمن برامج التطوير المهني للمعلمين",
      "الكليات والأقسام الأكاديمية الداعمة لتطوير التدريس",
      "المدربون المستقلون ومحاضرو الأكاديميات التعليمية",
    ],
  },
  {
    slug: "ai-for-teaching-and-learning",
    locale: "ar",
    status: "published",
    isConceptProposal: true,
    category: "pedagogy",
    audienceKeys: ["educators", "institutions"],
    title: "الذكاء الاصطناعي في التدريس وتصميم التعلم",
    description:
      "إعادة تصميم الأنشطة التعليمية، وسياسات الاستخدام داخل القاعة، ومهام التفكير النقدي، والتقييم الأصيل في عصر الذكاء الاصطناعي.",
    longDescription:
      "مع وصول الطلاب الفوري إلى أدوات الذكاء الاصطناعي التوليدي، لم تعد الواجبات التقليدية وحدها كافية لقياس التعلّم الحقيقي. يساعد هذا البرنامج أعضاء هيئة التدريس والقيادات التربوية على وضع سياسات واضحة وعادلة لاستخدام الذكاء الاصطناعي، وإعادة تصميم التكليفات لتركّز على التفكير النقدي والفهم العميق والمناقشة الأصيلة.",
    audience: ["أعضاء هيئة التدريس", "القيادات الأكاديمية", "مصممو المناهج"],
    level: "متوسط",
    duration: "مرن وقابل للتخصيص (نصف يوم أو برنامج مؤسسي متكامل)",
    deliveryFormat: "ندوة تطبيقية واستوديو تصميم تعليمي",
    coverImage: "/images/covers/teaching-learning.svg",
    learningOutcomes: [
      "بناء سياسة صفّية واضحة وشفافة تحدد متى يُمنع الذكاء الاصطناعي، ومتى يُسمح به مع الإفصاح، ومتى يُدمج في النشاط.",
      "تطوير التكليفات المعرضة للنسخ الآلي لتركّز على خطوات التفكير، والمناقشة الشفوية، والتطبيق السياقي.",
      "تصميم أنشطة تعليمية ينقد فيها الطلاب أخطاء الذكاء الاصطناعي لتعميق فهمهم للمادة العلمية.",
      "دمج الثقافة الواعية بالذكاء الاصطناعي ضمن مخرجات التعلّم الأساسية للمقرر.",
    ],
    topics: [
      "كيف غيّر الذكاء الاصطناعي التوليدي مفهوم الواجبات والتكليفات المنزلية؟",
      "نموذج الإشارات الثلاث لسياسات الذكاء الاصطناعي داخل المقرر",
      "تصميم التقييمات الأصيلة والأنشطة المعززة للتفكير النقدي",
      "استراتيجية «انقد إجابة النموذج» لتنمية المحاكمة العقلية لدى الطلاب",
      "ورشة عمل تطبيقية: إعادة تصميم وحدة دراسية أو تكليف فعلي",
    ],
    idealFor: [
      "الجامعات التي تحدّث لوائح التدريس والنزاهة الأكاديمية",
      "لجان تطوير المناهج ووحدات الابتكار التعليمي",
      "المدارس والمؤسسات التي تبني استراتيجية تعليمية طويلة المدى",
    ],
  },
];

export function getTrainingPrograms(locale: SupportedLocale): TrainingProgram[] {
  return programsData.filter(
    (program) => program.locale === locale && program.status === "published"
  );
}

export function getTrainingProgramBySlug(
  locale: SupportedLocale,
  slug: string
): TrainingProgram | undefined {
  return programsData.find(
    (program) =>
      program.locale === locale &&
      program.slug === slug &&
      program.status === "published"
  );
}

export function getTrainingProgramsByAudience(
  locale: SupportedLocale,
  audienceKey: AudienceSegment
): TrainingProgram[] {
  return getTrainingPrograms(locale).filter((program) =>
    program.audienceKeys.includes(audienceKey)
  );
}

export function getRelatedTrainingPrograms(
  locale: SupportedLocale,
  currentSlug: string,
  limit = 3
): TrainingProgram[] {
  const current = getTrainingProgramBySlug(locale, currentSlug);
  const others = getTrainingPrograms(locale).filter(
    (item) => item.slug !== currentSlug
  );
  if (!current) return others.slice(0, limit);

  const scored = others.sort((a, b) => {
    const aOverlap = a.audienceKeys.filter((k) =>
      current.audienceKeys.includes(k)
    ).length;
    const bOverlap = b.audienceKeys.filter((k) =>
      current.audienceKeys.includes(k)
    ).length;
    return bOverlap - aOverlap;
  });

  return scored.slice(0, limit);
}

export function getAllTrainingSlugs(): string[] {
  return Array.from(new Set(programsData.map((p) => p.slug)));
}
