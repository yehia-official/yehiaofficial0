import type {
  AudienceSegment,
  Resource,
  ResourceCategoryKey,
  SupportedLocale,
} from "@/types";

export const resourceCategoryLabels: Record<
  ResourceCategoryKey | "all",
  Record<SupportedLocale, string>
> = {
  all: {
    en: "All Resources",
    ar: "جميع المصادر",
  },
  "ai-tools": {
    en: "AI Tools",
    ar: "أدوات الذكاء الاصطناعي",
  },
  "prompt-engineering": {
    en: "Prompt Engineering",
    ar: "هندسة الأوامر",
  },
  "ai-for-students": {
    en: "AI for Students",
    ar: "الذكاء الاصطناعي للطلاب",
  },
  "ai-for-educators": {
    en: "AI for Educators",
    ar: "الذكاء الاصطناعي للمعلمين",
  },
  "ai-productivity": {
    en: "AI Productivity",
    ar: "الإنتاجية الذكية",
  },
  "tutorials-guides": {
    en: "Tutorials & Guides",
    ar: "شروحات وأدلة تطبيقية",
  },
};

const resourcesData: Resource[] = [
  // ================= ENGLISH RESOURCES =================
  {
    slug: "how-to-choose-the-right-ai-tool-for-learning",
    locale: "en",
    status: "published",
    categoryKey: "ai-tools",
    category: "AI Tools",
    audienceKeys: ["students", "educators"],
    title: "How to Choose the Right AI Tool Without Tool Fatigue",
    excerpt:
      "A practical decision framework for picking reliable AI tools based on your actual learning or teaching task instead of chasing weekly hype.",
    content:
      "Every week brings dozens of newly launched AI apps, browser extensions, and wrappers. For students and educators, trying everything creates cognitive overload rather than better learning. Start with the task—comprehension, synthesis, drafting, or review—before choosing the tool.",
    coverImage: "/images/covers/generative-ai.svg",
    readingTime: 5,
    publishedAt: "2026-02-10",
    keyTakeaways: [
      "Start with the learning problem, never with the trending tool name.",
      "Keep a core stack of 2–3 dependable tools rather than 15 overlapping subscriptions.",
      "Evaluate tools on source transparency, privacy controls, and exportability.",
    ],
    sections: [
      {
        heading: "1. Why Most Learners Experience AI Tool Overload",
        paragraphs: [
          "Every week brings announcements of new AI platforms promising instant summaries, automated slides, or effortless study notes. When learners jump from app to app, their notes become fragmented across platforms they stop opening two weeks later.",
          "Real progress comes from mastering a small, intentional set of tools and understanding how to direct them clearly.",
        ],
      },
      {
        heading: "2. Match the Tool Category to the Cognitive Task",
        paragraphs: [
          "Instead of memorizing brand names, classify AI tools into four practical buckets:",
        ],
        bullets: [
          "Conversational Reasoning Models: Best for Socratic tutoring, breaking down difficult concepts, and refining outlines.",
          "Document-Grounded Workspaces: Best when working strictly inside uploaded lecture slides, syllabi, or verified PDFs.",
          "Formatting & Visual Structuring Tools: Useful for turning finalized outlines into clean diagrams or teaching visuals.",
          "Lightweight Automation Connectors: Helpful once a manual workflow already works and repeats every week.",
        ],
      },
      {
        heading: "3. Three Questions Before Adopting Any New Tool",
        paragraphs: [
          "Before creating another account or uploading coursework, run a quick three-point check:",
        ],
        bullets: [
          "Does it cite or anchor answers to the exact documents I provide?",
          "Can I export my notes cleanly in Markdown, PDF, or plain text?",
          "Does it protect student or personal privacy without locking me in?",
        ],
        callout: {
          title: "Practical Rule of Thumb",
          body: "If a specialized tool only wraps a basic prompt you could run yourself in your main AI assistant, skip the extra tool and save the prompt template instead.",
        },
      },
    ],
  },
  {
    slug: "context-first-prompting-framework",
    locale: "en",
    status: "published",
    categoryKey: "prompt-engineering",
    category: "Prompt Engineering",
    audienceKeys: ["students", "educators", "institutions"],
    title: "The Context-First Prompting Framework for Deeper Learning",
    excerpt:
      "Why generic one-line prompts produce generic answers—and how providing context, constraints, and evaluation rules transforms AI responses.",
    content:
      "Prompt engineering is not about memorizing secret phrases. It is the skill of articulating context, defining what good looks like, and guiding the model to collaborate with your thinking rather than replacing it.",
    coverImage: "/images/covers/prompt-engineering.svg",
    readingTime: 6,
    publishedAt: "2026-02-18",
    keyTakeaways: [
      "Models cannot read your unspoken academic level, syllabus context, or goal.",
      "Explicit constraints prevent bloated, textbook-style generic paragraphs.",
      "Asking the model to ask clarifying questions first dramatically improves accuracy.",
    ],
    sections: [
      {
        heading: "1. Why 'Explain X' Gives Mediocre Results",
        paragraphs: [
          "When you type 'Explain recursion' or 'Help me plan a lesson on photosynthesis', the model guesses an average audience, an average depth, and a generic structure. The result feels accurate on the surface but rarely fits your actual level.",
          "Giving 30 seconds of structured context changes everything.",
        ],
      },
      {
        heading: "2. The Four Building Blocks of a Clear Prompt",
        paragraphs: [
          "Use four simple components whenever a task matters:",
        ],
        bullets: [
          "Who & Level: Your current background or the level of your students.",
          "Goal: What you want to understand, produce, or test.",
          "Source & Constraints: What material to rely on, tone, length, and what to avoid.",
          "Interaction Mode: Ask for step-by-step guidance, critique, or questions—not just a final dump.",
        ],
        promptExample: {
          label: "Reusable Socratic Study Prompt",
          prompt:
            "I am a second-year computer science student studying operating systems. Help me truly understand deadlocks. Do not give me a full lecture at once. Explain one core condition at a time using a real-world analogy, then ask me one short check question and wait for my answer before moving on.",
        },
      },
      {
        heading: "3. Iterate Like a Conversation, Not a Vending Machine",
        paragraphs: [
          "Treat the first response as Draft Zero. Push back: ask for a concrete counterexample, ask where the explanation simplifies reality, or paste your own attempt and ask strictly for diagnostic feedback.",
        ],
      },
    ],
  },
  {
    slug: "ethical-ai-study-workflows-for-university-students",
    locale: "en",
    status: "published",
    categoryKey: "ai-for-students",
    category: "AI for Students",
    audienceKeys: ["students"],
    title: "Using AI to Study Smarter at University Without Compromising Integrity",
    excerpt:
      "Practical ways to use AI for comprehension, active recall, and exam preparation—while avoiding shortcuts that weaken your skills.",
    content:
      "When AI writes your assignment for you, you submit a file—but your brain skips the exact struggle that builds competence. Responsible AI study workflows put your own thinking first and use AI as a tireless practice partner.",
    coverImage: "/images/covers/university-life.svg",
    readingTime: 7,
    publishedAt: "2026-02-26",
    keyTakeaways: [
      "Never ask AI to invent references or submit AI-generated writing as original coursework.",
      "Use AI to quiz you on your own lecture notes instead of passively re-reading summaries.",
      "Verify all formulas, dates, and claims against your primary textbook or course slides.",
    ],
    sections: [
      {
        heading: "1. The Trap of Passive AI Summaries",
        paragraphs: [
          "Summarizing a 40-page chapter into ten bullet points feels productive, yet passive reading creates an illusion of competence. Real retention requires retrieval—forcing your brain to recall and apply concepts.",
        ],
      },
      {
        heading: "2. Three High-Integrity Student Workflows",
        paragraphs: [
          "Here are three ways university students can gain real academic value ethically:",
        ],
        bullets: [
          "Concept Unblocking: Paste a confusing paragraph from your lecture notes and ask for two simpler explanations plus one worked example.",
          "Active Recall Drills: Upload your own study notes and ask for 5 scenario-based questions—hiding the answers until you respond.",
          "Argument Stress-Testing: Write your own essay outline first, then ask AI to point out logical gaps or counterarguments you should consider.",
        ],
        promptExample: {
          label: "Active Recall Practice Prompt",
          prompt:
            "Based strictly on the lecture notes I pasted below, ask me 5 progressive exam-style questions (from foundational to analytical). Ask one question at a time, wait for my response, and critique my answer honestly against the notes.",
        },
      },
      {
        heading: "3. Non-Negotiable Academic Red Lines",
        paragraphs: [
          "Responsible AI literacy means knowing what never to do: never ask an AI model to generate bibliographic citations from memory (models frequently fabricate plausible-looking paper titles), never bypass course policies, and never submit unauthored output as your own work.",
        ],
        callout: {
          title: "Academic Integrity Reminder",
          body: "Always check your instructor's syllabus policy. When AI assistance is permitted for brainstorming or editing, keep a brief note documenting how you used it.",
        },
      },
    ],
  },
  {
    slug: "designing-lesson-plans-and-rubrics-with-ai",
    locale: "en",
    status: "published",
    categoryKey: "ai-for-educators",
    category: "AI for Educators",
    audienceKeys: ["educators", "institutions"],
    title: "A Teacher's Workflow for AI-Assisted Lesson Planning & Rubrics",
    excerpt:
      "How educators can cut routine preparation friction while keeping pedagogical judgment, local context, and human warmth at the center.",
    content:
      "AI cannot replace a teacher's relationship with students or understanding of classroom dynamics. What it can do remarkably well is remove the blank-page friction when drafting differentiated examples, activity variations, and clear assessment rubrics.",
    coverImage: "/images/covers/educators-toolkit.svg",
    readingTime: 6,
    publishedAt: "2026-03-04",
    keyTakeaways: [
      "Keep human pedagogical goals first; let AI generate initial options and variations.",
      "Use AI to differentiate one core reading or exercise into multiple support levels.",
      "Always review generated questions and rubrics for accuracy, bias, and curriculum alignment.",
    ],
    sections: [
      {
        heading: "1. Where Educators Lose the Most Preparation Time",
        paragraphs: [
          "Most teachers already know what their students need to learn. The time drain happens in formatting rubrics, writing three versions of a practice worksheet, or coming up with fresh real-world scenarios after a long teaching day.",
        ],
      },
      {
        heading: "2. The 80/20 Educator Co-Design Loop",
        paragraphs: [
          "Instead of asking AI to 'write a full lesson plan', keep ownership of the learning objective and sequence, then delegate structured drafting:",
        ],
        bullets: [
          "Define the exact learning outcome, student age/stage, and class duration yourself.",
          "Ask AI for three distinct hook activities or real-world case scenarios relevant to your students' environment.",
          "Generate a 4-level analytic rubric aligned to your exact learning criteria, then edit wording for clarity.",
        ],
        promptExample: {
          label: "Analytic Rubric Drafting Prompt",
          prompt:
            "Act as an instructional design assistant. Create a clear, student-friendly 4-level rubric (Exemplary, Proficient, Developing, Needs Support) for a 10-minute undergraduate presentation evaluating renewable energy trade-offs. Criteria: Conceptual Accuracy, Evidence Quality, Trade-off Analysis, and Clarity of Delivery. Output as a clean table.",
        },
      },
      {
        heading: "3. Human Review Is Never Optional",
        paragraphs: [
          "Every AI-drafted worksheet or rubric requires educator verification. Check factual precision, cultural relevance, appropriate difficulty, and clear alignment with what was actually taught in class.",
        ],
      },
    ],
  },
  {
    slug: "building-a-calm-weekly-learning-workflow",
    locale: "en",
    status: "published",
    categoryKey: "ai-productivity",
    category: "AI Productivity",
    audienceKeys: ["students", "educators"],
    title: "Building a Calm Weekly Learning & Research Workflow",
    excerpt:
      "Turn scattered notes, saved links, and lecture takeaways into a structured 30-minute weekly review habit supported by AI.",
    content:
      "Productivity in education is not about doing more busywork faster. It is about creating clarity so your best attention goes toward deep reading, practice, and teaching.",
    coverImage: "/images/covers/productivity-workflows.svg",
    readingTime: 5,
    publishedAt: "2026-03-12",
    keyTakeaways: [
      "Capture notes in one consistent inbox throughout the week.",
      "Run a 30-minute end-of-week synthesis to extract unresolved questions and priorities.",
      "Automate only workflows that you have already validated manually.",
    ],
    sections: [
      {
        heading: "1. Capture First, Organize Once a Week",
        paragraphs: [
          "Trying to perfectly format notes during a live lecture splits your attention. Capture raw, messy observations in one place first, then dedicate a calm weekly slot to structure and connect them.",
        ],
      },
      {
        heading: "2. The 3-Step Weekly Synthesis Routine",
        paragraphs: [
          "At the end of each study or teaching week, follow three lightweight steps:",
        ],
        bullets: [
          "Consolidate: Gather your raw notes from lectures, readings, or classroom reflections.",
          "Synthesize & Spot Gaps: Use AI to group themes and highlight concepts that still look unclear or incomplete.",
          "Schedule Practice: Convert gaps into 2–3 specific study blocks or preparation tasks for next week.",
        ],
      },
      {
        heading: "3. When Light Automation Makes Sense",
        paragraphs: [
          "Once you repeat the same curation step every week—such as collecting new AI in education articles and summarizing key takeaways—simple workflow pipelines can handle collection while you keep final curation judgment.",
        ],
      },
    ],
  },
  {
    slug: "step-by-step-critique-the-ai-classroom-activity",
    locale: "en",
    status: "published",
    categoryKey: "tutorials-guides",
    category: "Tutorials & Guides",
    audienceKeys: ["educators", "students", "institutions"],
    title: "Step-by-Step Guide: Running a 'Critique the AI' Learning Activity",
    excerpt:
      "A ready-to-run 45-minute classroom or workshop exercise that teaches subject mastery and critical AI literacy at the same time.",
    content:
      "One of the most effective ways to teach both disciplinary rigor and AI literacy is inviting learners to inspect, fact-check, and improve a flawed AI response.",
    coverImage: "/images/covers/teaching-learning.svg",
    readingTime: 6,
    publishedAt: "2026-03-20",
    keyTakeaways: [
      "Students learn deeper concepts when diagnosing subtle errors rather than reading polished answers.",
      "Works across STEM, humanities, language learning, and professional training.",
      "Requires zero student accounts if the instructor prepares the printed or projected output.",
    ],
    sections: [
      {
        heading: "1. Why 'Critique the Model' Works So Well",
        paragraphs: [
          "When learners assume AI is always authoritative, they stop questioning. When you intentionally give them an AI response containing subtle reasoning flaws, missing context, or oversimplifications, they must rely on core course knowledge to fix it.",
        ],
      },
      {
        heading: "2. How to Run the 45-Minute Session",
        paragraphs: [
          "You can run this activity even in low-tech classrooms with a single projector or printed handout:",
        ],
        bullets: [
          "Minutes 0–10 (Setup): Present a core disciplinary question alongside an AI-generated answer containing 2–3 realistic weaknesses.",
          "Minutes 10–25 (Small Group Audit): In pairs, learners highlight what is accurate, what is vague, and what is factually or logically flawed—citing course concepts.",
          "Minutes 25–35 (Rewrite & Upgrade): Each pair rewrites the weakest section in their own rigorous words.",
          "Minutes 35–45 (Debrief): Discuss both the subject lesson and what the exercise revealed about how AI models behave.",
        ],
        callout: {
          title: "Zero-Account Accessibility",
          body: "Because the instructor prepares the sample AI output ahead of time, students do not need paid subscriptions or personal accounts to participate.",
        },
      },
    ],
  },

  // ================= ARABIC RESOURCES =================
  {
    slug: "how-to-choose-the-right-ai-tool-for-learning",
    locale: "ar",
    status: "published",
    categoryKey: "ai-tools",
    category: "أدوات الذكاء الاصطناعي",
    audienceKeys: ["students", "educators"],
    title: "كيف تختار أداة الذكاء الاصطناعي المناسبة دون الوقوع في تشتت الأدوات؟",
    excerpt:
      "إطار عملي لاختيار أدوات ذكاء اصطناعي موثوقة بناءً على مهمتك التعليمية أو التدريسية الفعلية بدلاً من ملاحقة كل أداة جديدة أسبوعياً.",
    content:
      "يظهر كل أسبوع عشرات التطبيقات والإضافات الجديدة التي تعد بنتائج فورية. بالنسبة للطلاب والمعلمين، تجربة كل شيء تخلق عبئاً ذهنياً وتشتتاً في الملاحظات بدلاً من تحسين التعلّم. القاعدة الأهم: ابدأ بالمهمة التعليمية أولاً لا باسم الأداة الرائجة.",
    coverImage: "/images/covers/generative-ai.svg",
    readingTime: 5,
    publishedAt: "2026-02-10",
    keyTakeaways: [
      "ابدأ بتحديد المشكلة أو المهمة التعليمية قبل البحث عن اسم الأداة.",
      "اعتمد على حزمة أساسية من أداتين أو ثلاث أدوات موثوقة بدلاً من تشتيت ملفاتك في عشر منصات.",
      "قيّم أي أداة بناءً على شفافية المصادر، وحماية الخصوصية، وسهولة تصدير ملاحظاتك.",
    ],
    sections: [
      {
        heading: "١. لماذا يعاني أغلب المتعلمين من إرهاق كثرة الأدوات؟",
        paragraphs: [
          "مع الإعلانات اليومية عن منصات تلخيص المحاضرات وتوليد العروض، ينتقل الكثير من الطلاب والمعلمين من تطبيق لآخر، فتتبعثر ملاحظاتهم وملفاتهم عبر حسابات يتوقفون عن فتحها بعد أسبوعين.",
          "الاستفادة الحقيقية تأتي من إتقان عدد محدود وواضح من الأدوات وفهم طريقة توجيهها بذكاء.",
        ],
      },
      {
        heading: "٢. اربط فئة الأداة بنوع المهمة الذهنية",
        paragraphs: [
          "بدلاً من حفظ أسماء عشرات المنصات، صنّف الأدوات في أربع فئات عملية:",
        ],
        bullets: [
          "نماذج المحادثة والاستنتاج: مثالية للشرح المتدرج، وتبسيط المفاهيم الصعبة، ومراجعة الهياكل والأفكار.",
          "مساحات العمل المرتبطة بالمستندات: الأنسب عندما تريد العمل حصرياً داخل ملفات المحاضرات والكتب المرفوعة دون الخروج عنها.",
          "أدوات التنظيم البصري والعروض: مفيدة لتحويل هيكل جاهز ومدقق إلى مخططات توضيحية أو شرائح مساعدة.",
          "أدوات الأتمتة الخفيفة: تُستخدم فقط بعد أن تنجح في بناء مسار عمل يدوي واضح يتكرر أسبوعياً.",
        ],
      },
      {
        heading: "٣. ثلاثة أسئلة قبل إنشاء حساب في أي أداة جديدة",
        paragraphs: [
          "قبل رفع ملفاتك الدراسية أو تحضيراتك في منصة جديدة، اسأل نفسك:",
        ],
        bullets: [
          "هل تربط الأداة إجاباتها بالمصادر والملفات التي أقدمها لها بوضوح؟",
          "هل يمكنني تصدير ملاحظاتي ومخرجاتي بسهولة بصيغ مفتوحة ومقروءة؟",
          "هل تحترم خصوصية البيانات ولا تحتجز محتواي داخلها؟",
        ],
        callout: {
          title: "قاعدة عملية مختصرة",
          body: "إذا كانت الأداة الجديدة مجرد واجهة لأمر بسيط يمكنك كتابته بنفسك في مساعدك الذكي الأساسي، فوفّر وقتك واحتفظ بقالب الأمر بدلاً من إضافة أداة جديدة.",
        },
      },
    ],
  },
  {
    slug: "context-first-prompting-framework",
    locale: "ar",
    status: "published",
    categoryKey: "prompt-engineering",
    category: "هندسة الأوامر",
    audienceKeys: ["students", "educators", "institutions"],
    title: "إطار «السياق أولاً» لكتابة أوامر ذكاء اصطناعي تعمّق الفهم",
    excerpt:
      "لماذا تعطي الأوامر المختصرة إجابات عامة وسطحية؟ وكيف يغيّر تحديد السياق والقيود ومعايير التقييم جودة المخرجات بالكامل؟",
    content:
      "هندسة الأوامر ليست حفظ عبارات سرية جاهزة، بل هي مهارة التعبير الواضح عن السياق، وتحديد شكل المخرجات الجيدة، وتوجيه النموذج ليكون شريك تفكير لا بديلاً عنه.",
    coverImage: "/images/covers/prompt-engineering.svg",
    readingTime: 6,
    publishedAt: "2026-02-18",
    keyTakeaways: [
      "لا يستطيع النموذج تخمين مستواك الدراسي أو سياق مقررك ما لم تذكره بوضوح.",
      "وضع قيود واضحة يمنع الإجابات الإنشائية الطويلة غير المفيدة.",
      "طلب طرح أسئلة توضيحية أولاً يرفع دقة النتيجة بشكل ملموس.",
    ],
    sections: [
      {
        heading: "١. لماذا تفشل عبارة «اشرح لي كذا» في إعطاء نتيجة مميزة؟",
        paragraphs: [
          "عندما تكتب «اشرح لي البرمجة العودية» أو «خطط لي درساً عن البناء الضوئي» دون تفاصيل، يفترض النموذج جمهوراً افتراضياً عاماً وعمقاً متوسطاً، فتبدو الإجابة صحيحة ظاهرياً لكنها نادراً ما تناسب احتياجك الفعلي.",
          "تخصيص ٣٠ ثانية لتوضيح السياق يصنع فارقاً هائلاً في جودة التفاعل.",
        ],
      },
      {
        heading: "٢. المكوّنات الأربعة للأمر الواضح",
        paragraphs: [
          "في أي مهمة دراسية أو تعليمية مهمة، احرص على تضمين أربعة عناصر بسيطة:",
        ],
        bullets: [
          "الهوية والمستوى: مستواك الحالي أو المرحلة الدراسية لطلابك.",
          "الهدف الفعلي: ماذا تريد أن تفهم أو تبني أو تختبر؟",
          "المصدر والقيود: على أي مادة يعتمد؟ وما الطول والأسلوب وما الذي يجب تجنبه؟",
          "أسلوب التفاعل: اطلب شرحاً متدرجاً أو حواراً سقراطياً أو نقداً بدلاً من سرد طويل دفعة واحدة.",
        ],
        promptExample: {
          label: "قالب أمر عملي للمذاكرة التفاعلية",
          prompt:
            "أنا طالب في الفرقة الثانية بقسم علوم الحاسب أدرس مقرر نظم التشغيل. ساعدني على فهم موضوع (Deadlocks) فهماً عميقاً. لا تشرح كل شيء دفعة واحدة؛ اشرح شرطاً واحداً في كل مرة بمثال واقعي مبسط، ثم اطرح عليّ سؤال فهم قصيراً وانتظر إجابتي قبل الانتقال للخطوة التالية.",
        },
      },
      {
        heading: "٣. تعامل مع الإجابة الأولى كمسودة قابلة للحوار",
        paragraphs: [
          "اعتبر الرد الأول نقطة بداية للحوار؛ اطلب مثالاً مضاداً، أو اسأل عن الحالات التي لا ينطبق عليها الشرح، أو اعرض محاولتك الشخصية واطلب ملاحظات تشخيصية محددة.",
        ],
      },
    ],
  },
  {
    slug: "ethical-ai-study-workflows-for-university-students",
    locale: "ar",
    status: "published",
    categoryKey: "ai-for-students",
    category: "الذكاء الاصطناعي للطلاب",
    audienceKeys: ["students"],
    title: "كيف تستخدم الذكاء الاصطناعي للمذاكرة الجامعية بذكاء ودون المساس بالنزاهة الأكاديمية؟",
    excerpt:
      "مسارات عملية لاستخدام الذكاء الاصطناعي في استيعاب المحاضرات والاسترجاع النشط والاستعداد للاختبارات بعيداً عن الاختصارات الضارة.",
    content:
      "حين يكتب الذكاء الاصطناعي التكليف نيابةً عنك، قد تسلّم ملفاً، لكن عقلك يفقد التمرين الذهني الذي يبني الكفاءة الحقيقية. الاستخدام المسؤول يضع تفكيرك أولاً ويجعل الذكاء الاصطناعي شريك تدريب ومراجعة.",
    coverImage: "/images/covers/university-life.svg",
    readingTime: 7,
    publishedAt: "2026-02-26",
    keyTakeaways: [
      "لا تطلب أبداً مراجع علمية من ذاكرة النموذج ولا تقدّم نصوصاً مولّدة آلياً باعتبارها عملك الأصيل.",
      "استخدم الذكاء الاصطناعي لاختبار نفسك في ملاحظاتك بدلاً من الاكتفاء بقراءة الملخصات.",
      "تحقق دائماً من المعادلات والتواريخ والمفاهيم بالرجوع إلى المرجع الأساسي للمقرر.",
    ],
    sections: [
      {
        heading: "١. فخ الملخصات السريعة ووهم الفهم",
        paragraphs: [
          "تلخيص فصل من ٤٠ صفحة في عشر نقاط يمنح شعوراً زائفاً بالإنجاز، لكن القراءة السلبية لا تثبّت المعلومة في الذاكرة طويلة المدى. التعلّم الحقيقي يتطلب الاسترجاع النشط واختبار الفهم.",
        ],
      },
      {
        heading: "٢. ثلاثة مسارات مذاكرة عالية القيمة وكاملة النزاهة",
        paragraphs: [
          "إليك ثلاث طرق عملية تمنح طالب الجامعة فائدة حقيقية مشروعة:",
        ],
        bullets: [
          "تفكيك الفقرات المعقدة: انسخ فقرة غامضة من محاضرتك واطلب تبسيطها بطريقتين مختلفتين مع مثال تطبيقي.",
          "تدريبات الاسترجاع النشط: زوّد النموذج بملاحظاتك واطلب ٥ أسئلة تطبيقية متدرجة دون إظهار الإجابات إلا بعد محاولتك.",
          "اختبار قوة الحجة: اكتب مسودتك أو هيكلك البحثي بنفسك أولاً، ثم اطلب من النموذج الإشارة إلى الثغرات المنطقية أو الأسئلة المتوقعة.",
        ],
        promptExample: {
          label: "أمر تطبيقي للتدرب على الاختبارات",
          prompt:
            "بالاعتماد حصراً على ملاحظات المحاضرة المرفقة أدناه، اطرح عليّ ٥ أسئلة تدريبية متدرجة الصعوبة (من الفهم الأساسي إلى التحليل). اطرح سؤالاً واحداً في كل مرة، وانتظر إجابتي، ثم قيّم مدى دقتها مقارنةً بالملاحظات.",
        },
      },
      {
        heading: "٣. خطوط حمراء أكاديمية لا تقبل التهاون",
        paragraphs: [
          "الوعي المسؤول بالذكاء الاصطناعي يعني معرفة ما يجب تجنبه تماماً: لا تطلب توليد قائمة مراجع علمية من ذاكرة النموذج (لأن النماذج قد تختلق عناوين أبحاث تبدو حقيقية)، ولا تتجاوز سياسة أستاذ المقرر، ولا تنسب مخرجات آلية لنفسك.",
        ],
        callout: {
          title: "تنبيه النزاهة الأكاديمية",
          body: "راجع دائماً تعليمات المقرر الجامعي. وعند السماح باستخدام الذكاء الاصطناعي في العصف الذهني أو المراجعة اللغوية، احتفظ بملاحظة شفافة توضّح كيف استخدمته.",
        },
      },
    ],
  },
  {
    slug: "designing-lesson-plans-and-rubrics-with-ai",
    locale: "ar",
    status: "published",
    categoryKey: "ai-for-educators",
    category: "الذكاء الاصطناعي للمعلمين",
    audienceKeys: ["educators", "institutions"],
    title: "مسار عمل المعلم لتخطيط الدروس وبناء سلالم التقييم بمساعدة الذكاء الاصطناعي",
    excerpt:
      "كيف يقلّل المعلمون والمحاضرون عبء التحضير الروتيني مع إبقاء الخبرة التربوية والسياق الإنساني في قلب العملية التعليمية.",
    content:
      "لا يمكن للذكاء الاصطناعي أن يحل محل علاقة المعلم بطلابه أو تقديره التربوي داخل القاعة، لكنه يبرع في إزالة عبء الصفحة البيضاء عند صياغة الأمثلة المتدرجة وتنويع الأنشطة وبناء معايير التقييم.",
    coverImage: "/images/covers/educators-toolkit.svg",
    readingTime: 6,
    publishedAt: "2026-03-04",
    keyTakeaways: [
      "احتفظ بملكية الهدف التربوي؛ ودع الذكاء الاصطناعي يقترح مسودات وبدائل أولية.",
      "استخدم الأدوات الذكية لتكييف النشاط الواحد ليناسب مستويات استيعاب متنوعة.",
      "راجع كل نشاط أو معيار تقييم لضمان الدقة العلمية والملاءمة الثقافية والتربوية.",
    ],
    sections: [
      {
        heading: "١. أين يُستنزف وقت المعلم في التحضير اليومي؟",
        paragraphs: [
          "يعرف المعلم المتمرس تماماً ماذا يحتاج طلابه أن يتعلموا، غير أن الوقت الأكبر يضيع في تنسيق الجداول، وإعداد ثلاث نسخ متدرجة من ورقة العمل، أو ابتكار أمثلة حياتية جديدة بعد يوم تدريسي طويل.",
        ],
      },
      {
        heading: "٢. معادلة التشارك التربوي (٨٠ / ٢٠)",
        paragraphs: [
          "بدلاً من طلب «خطة درس كاملة جاهزة»، احتفظ أنت بتحديد نواتج التعلّم وتسلسل الحصة، وفوّض مهام الصياغة المساعدة:",
        ],
        bullets: [
          "حدّد بنفسك ناتج التعلّم الدقيق، والمرحلة العمرية، وزمن الحصة أو المحاضرة.",
          "اطلب ٣ أنشطة تمهيدية مختلفة أو مواقف تطبيقية قريبة من بيئة طلابك.",
          "اطلب مسودة سلّم تقييم وصفي (Rubric) واضح المعايير ثم عدّل صياغته بأسلوبك.",
        ],
        promptExample: {
          label: "قالب أمر لبناء سلّم تقييم وصفي (Rubric)",
          prompt:
            "اعمل كمساعد تصميم تعليمي. أنشئ سلّم تقييم وصفي من ٤ مستويات (متميز، متقن، قيد التطور، يحتاج دعماً) لتقييم عرض تقديمي طلابي مدته ١٠ دقائق حول مقارنة مصادر الطاقة المتجددة. المعايير: الدقة العلمية، جودة الأدلة، تحليل المفاضلات، ووضوح العرض. اعرض النتيجة في جدول منظم وواضح للطلاب.",
        },
      },
      {
        heading: "٣. المراجعة التربوية البشرية خطوة لا غنى عنها",
        paragraphs: [
          "كل ورقة عمل أو سؤال مقترح يحتاج إلى عين المعلم الفاحصة للتأكد من سلامة المعلومة، ومناسبتها لمستوى الصف، وارتباطها الفعلي بما شُرح داخل القاعة.",
        ],
      },
    ],
  },
  {
    slug: "building-a-calm-weekly-learning-workflow",
    locale: "ar",
    status: "published",
    categoryKey: "ai-productivity",
    category: "الإنتاجية الذكية",
    audienceKeys: ["students", "educators"],
    title: "بناء منظومة أسبوعية هادئة للتعلّم وتنظيم المعرفة",
    excerpt:
      "كيف تحوّل الملاحظات المتفرقة والروابط المحفوظة وخلاصات المحاضرات إلى مراجعة أسبوعية منظمة في ٣٠ دقيقة؟",
    content:
      "الإنتاجية الحقيقية في التعليم لا تعني إنجاز مهام شكلية بسرعة أكبر، بل تعني خلق وضوح ذهني يتيح توجيه طاقتك نحو الفهم العميق والتطبيق والتدريس.",
    coverImage: "/images/covers/productivity-workflows.svg",
    readingTime: 5,
    publishedAt: "2026-03-12",
    keyTakeaways: [
      "اجمع ملاحظاتك السريعة في مكان واحد ثابت طوال الأسبوع دون الانشغال بالتنسيق اللحظي.",
      "خصص ٣٠ دقيقة نهاية الأسبوع لتجميع الأفكار واستخراج النقاط غير الواضحة.",
      "لا تبدأ بأتمتة أي مسار عمل قبل أن تتقنه يدوياً وتثبت جدواه.",
    ],
    sections: [
      {
        heading: "١. دوّن أولاً ونظّم مرة واحدة أسبوعياً",
        paragraphs: [
          "محاولة تنسيق الملاحظات بشكل مثالي أثناء المحاضرة تشتت انتباهك عن الفهم. الأفضل تدوين الأفكار الخام في مكان واحد، ثم تخصيص جلسة أسبوعية هادئة لترتيبها وربطها.",
        ],
      },
      {
        heading: "٢. خطوات المراجعة الأسبوعية الثلاث",
        paragraphs: [
          "في نهاية كل أسبوع دراسي أو تدريسي، طبّق ثلاث خطوات بسيطة:",
        ],
        bullets: [
          "التجميع: اجمع ملاحظات المحاضرات والقراءات والأسئلة العالقة في مستند واحد.",
          "التلخيص واكتشاف الفجوات: استعن بالذكاء الاصطناعي لتجميع المحاور وإبراز النقاط التي لا تزال تحتاج مراجعة أو توضيحاً.",
          "جدولة التطبيق: حوّل الفجوات المعرفية إلى مهمتين أو ثلاث مهام مذاكرة أو تحضير محددة للأسبوع القادم.",
        ],
      },
      {
        heading: "٣. متى تصبح الأتمتة الخفيفة مفيدة؟",
        paragraphs: [
          "عندما تتكرر لديك مهمة أسبوعية ثابتة—مثل متابعة المستجدات التقنية وتصفيتها في خلاصة مركزة—يمكن لمسارات الأتمتة البسيطة توفير وقت الجمع الأولي مع بقاء القرار النهائي والاختيار بيدك.",
        ],
      },
    ],
  },
  {
    slug: "step-by-step-critique-the-ai-classroom-activity",
    locale: "ar",
    status: "published",
    categoryKey: "tutorials-guides",
    category: "شروحات وأدلة تطبيقية",
    audienceKeys: ["educators", "students", "institutions"],
    title: "دليل تطبيقي خطوة بخطوة: نشاط «انقد إجابة الذكاء الاصطناعي» داخل القاعة",
    excerpt:
      "نشاط تفاعلي جاهز للتطبيق في ٤٥ دقيقة ينمّي إتقان المادة العلمية والتفكير النقدي تجاه الذكاء الاصطناعي في آنٍ واحد.",
    content:
      "من أقوى الأنشطة التعليمية التي تجمع بين إتقان التخصص وبناء الوعي النقدي بالذكاء الاصطناعي دعوة المتعلمين إلى فحص إجابة مولّدة آلياً واكتشاف ثغراتها وتصويبها علمياً.",
    coverImage: "/images/covers/teaching-learning.svg",
    readingTime: 6,
    publishedAt: "2026-03-20",
    keyTakeaways: [
      "يتعمق فهم الطلاب للمادة حين يشخّصون الأخطاء الدقيقة بدلاً من قراءة إجابات جاهزة.",
      "يناسب التخصصات العلمية والإنسانية وتعلّم اللغات والتدريب المهني.",
      "لا يتطلب امتلاك الطلاب لحسابات أو اشتراكات إذا عرض المحاضر النموذج مطبوعاً أو على الشاشة.",
    ],
    sections: [
      {
        heading: "١. لماذا ينجح نشاط «انقد النموذج» تربوياً؟",
        paragraphs: [
          "حين يفترض المتعلم أن إجابة الذكاء الاصطناعي صحيحة دائماً يتوقف عن التساؤل. أما حين نعرض عليه إجابة تتضمن تبسيطاً مخلاً أو نقصاً في السياق أو خطأً استنتاجياً، فإنه يضطر للعودة إلى مفاهيم المقرر الأساسية لتصويبها.",
        ],
      },
      {
        heading: "٢. خطة تنفيذ النشاط في ٤٥ دقيقة",
        paragraphs: [
          "يمكن تنفيذ هذا النشاط في أي قاعة دراسية باستخدام شاشة عرض واحدة أو ورقة مطبوعة:",
        ],
        bullets: [
          "الدقائق ٠–١٠ (التمهيد): اعرض سؤالاً محورياً من المقرر مع إجابة مولّدة بالذكاء الاصطناعي تحتوي على ثغرتين أو ثلاث ثغرات واقعية.",
          "الدقائق ١٠–٢٥ (التدقيق الثنائي): يعمل الطلاب في ثنائيات لتحديد ما هو دقيق، وما هو غامض، وما هو خاطئ علمياً مع تعليل السبب.",
          "الدقائق ٢٥–٣٥ (إعادة الصياغة): يعيد كل فريق كتابة الجزء الأضعف بلغة علمية دقيقة وموثقة.",
          "الدقائق ٣٥–٤٥ (مناقشة ختامية): ناقش الدرس العلمي المستفاد، وما كشفه التمرين عن طبيعة عمل النماذج الذكية.",
        ],
        callout: {
          title: "ميزة عملية للقاعات الدراسية",
          body: "بما أن المعلم أو المدرب يجهّز النص المولّد مسبقاً، فلا يحتاج الطلاب إلى إنشاء حسابات أو الاتصال بالإنترنت للمشاركة الفعالة.",
        },
      },
    ],
  },
];

export function getResources(locale: SupportedLocale): Resource[] {
  return resourcesData.filter(
    (resource) => resource.locale === locale && resource.status === "published"
  );
}

export function getResourceBySlug(
  locale: SupportedLocale,
  slug: string
): Resource | undefined {
  return resourcesData.find(
    (resource) =>
      resource.locale === locale &&
      resource.slug === slug &&
      resource.status === "published"
  );
}

export function getResourcesByAudience(
  locale: SupportedLocale,
  audienceKey: AudienceSegment
): Resource[] {
  return getResources(locale).filter((resource) =>
    resource.audienceKeys.includes(audienceKey)
  );
}

export function getRelatedResources(
  locale: SupportedLocale,
  currentSlug: string,
  limit = 3
): Resource[] {
  const current = getResourceBySlug(locale, currentSlug);
  const others = getResources(locale).filter((r) => r.slug !== currentSlug);
  if (!current) return others.slice(0, limit);

  return others
    .sort((a, b) => {
      const aScore =
        (a.categoryKey === current.categoryKey ? 2 : 0) +
        a.audienceKeys.filter((k) => current.audienceKeys.includes(k)).length;
      const bScore =
        (b.categoryKey === current.categoryKey ? 2 : 0) +
        b.audienceKeys.filter((k) => current.audienceKeys.includes(k)).length;
      return bScore - aScore;
    })
    .slice(0, limit);
}

export function getAllResourceSlugs(): string[] {
  return Array.from(new Set(resourcesData.map((r) => r.slug)));
}
