"use client";

import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Sparkles,
  Check,
  Copy,
  GraduationCap,
  Presentation,
  Building2,
  Wand2,
  XCircle,
  CheckCircle2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { SupportedLocale } from "@/types";

type PersonaKey = "student" | "educator" | "institution";

type LabScenario = {
  id: PersonaKey;
  label: string;
  icon: typeof GraduationCap;
  weakTitle: string;
  weakPrompt: string;
  weakResult: string;
  smartTitle: string;
  smartTags: string[];
  smartPrompt: string;
  smartResult: string;
};

const SCENARIOS: Record<SupportedLocale, LabScenario[]> = {
  ar: [
    {
      id: "student",
      label: "طالب جامعي",
      icon: GraduationCap,
      weakTitle: "الطريقة الشائعة (نسخ سطحي)",
      weakPrompt: "لخّص لي محاضرة نظم التشغيل واكتب لي إجابة الواجب.",
      weakResult:
        "نتيجة عامة جداً، وهم بالفهم بدون استيعاب حقيقي، ومخالفة للنزاهة الأكاديمية تضعف مستواك في الامتحان.",
      smartTitle: "طريقة التعلّم النشط مع يحيى",
      smartTags: ["تحديد المستوى", "حوار سقراطي", "اختبار استرجاع نشط", "نزاهة ١٠٠٪"],
      smartPrompt:
        "أنا طالب سنة ثانية علوم حاسب أدرس موضوع Deadlocks من ملاحظات محاضرتي المرفقة. لا تعطني شرحاً كاملاً دفعة واحدة؛ اشرح شرطاً واحداً بمثال واقعي، ثم اسألني سؤال فهم قصير وانتظر إجابتي لتقييمها.",
      smartResult:
        "يتحول الذكاء الاصطناعي إلى محاور خاص يختبر فهمك خطوة بخطوة ويثبّت المعلومة في ذاكرتك طويلة المدى.",
    },
    {
      id: "educator",
      label: "معلم / دكتور جامعة",
      icon: Presentation,
      weakTitle: "الطريقة الشائعة (محتوى آلي باهت)",
      weakPrompt: "اعمل لي خطة درس وامتحان عن الطاقة المتجددة.",
      weakResult:
        "خطة مدرسية إنشائية مكررة لا تناسب وقت الحصة ولا الفروق الفردية بين طلابك.",
      smartTitle: "التصميم التعليمي المشترك",
      smartTags: ["نواتج التعلّم", "٣ مستويات صعوبة", "سلّم تقييم Rubric", "مراجعة المعلم"],
      smartPrompt:
        "اعمل كمساعد تصميم تعليمي لحصة مدتها ٤٥ دقيقة لطلاب الصف الأول الثانوي. الهدف: مقارنة مفاضلات الطاقة الشمسية وطاقة الرياح. اقترح نشاطاً تمهيدياً عصفياً لمدة ٧ دقائق، ثم أنشئ سلّم تقييم وصفي (Rubric) من ٤ مستويات واضح للطلاب.",
      smartResult:
        "تختصر ساعات من التحضير الروتيني وتحصل على مسودة احترافية قابلة للتعديل بلمستك التربوية.",
    },
    {
      id: "institution",
      label: "مؤسسة تعليمية",
      icon: Building2,
      weakTitle: "الوضع العشوائي بدون تدريب",
      weakPrompt: "منع تام غير قابل للتطبيق أو استخدام عشوائي بدون ضوابط.",
      weakResult:
        "فجوة بين الطلاب وأعضاء هيئة التدريس، وقلق مستمر حول جودة التقييمات والواجبات.",
      smartTitle: "إطار التمكين المؤسسي المتكامل",
      smartTags: ["سياسات واضحة", "ورش تطبيقية", "تقييمات أصيلة", "ثقافة نقدية"],
      smartPrompt:
        "تصميم برنامج تدريبي عملي يمكّن أعضاء هيئة التدريس من بناء تكليفات قائمة على التفكير النقدي ونشاط «انقد إجابة النموذج»، ويدرّب الطلاب على مسارات البحث الأخلاقي الموثق.",
      smartResult:
        "تحوّل مؤسسي متوازن يرفع كفاءة التدريس ويحمي المعايير الأكاديمية بثقة.",
    },
  ],
  en: [
    {
      id: "student",
      label: "University Student",
      icon: GraduationCap,
      weakTitle: "Common Habit (Passive Shortcut)",
      weakPrompt: "Summarize my Operating Systems lecture and write my assignment.",
      weakResult:
        "Generic textbook fluff, zero exam retention, and an academic integrity violation that weakens real competence.",
      smartTitle: "Engineered Active-Learning Workflow",
      smartTags: ["Role & Level", "Socratic Loop", "Active Recall", "100% Integrity"],
      smartPrompt:
        "I am a 2nd-year CS student studying Deadlocks from my attached lecture notes. Do not dump a full summary. Explain one condition at a time with a real-world analogy, ask me one diagnostic check question, and wait for my response before continuing.",
      smartResult:
        "AI becomes a tireless Socratic tutor that tests your recall step by step and builds lasting mastery.",
    },
    {
      id: "educator",
      label: "Educator & Faculty",
      icon: Presentation,
      weakTitle: "Common Habit (Generic One-Liner)",
      weakPrompt: "Write a lesson plan and quiz on renewable energy.",
      weakResult:
        "Bland, cookie-cutter material disconnected from your class duration, local context, and learner readiness.",
      smartTitle: "Co-Designed Pedagogical Workflow",
      smartTags: ["Clear Outcomes", "Differentiation", "4-Level Rubric", "Teacher Control"],
      smartPrompt:
        "Act as an instructional design assistant for a 45-minute Grade 10 session evaluating solar vs. wind trade-offs. Propose two 7-minute opening case hooks relevant to daily life, plus a student-friendly 4-level analytic rubric table.",
      smartResult:
        "Saves hours of formatting friction while keeping your pedagogical judgment and classroom warmth at the center.",
    },
    {
      id: "institution",
      label: "Institution",
      icon: Building2,
      weakTitle: "Unstructured Campus Adoption",
      weakPrompt: "Uneven informal student usage with unclear syllabus rules.",
      weakResult:
        "Confusion across faculty, vulnerable take-home assessments, and missed skill-building opportunities.",
      smartTitle: "Structured Institutional Enablement",
      smartTags: ["Clear Policies", "Faculty Labs", "Student Bootcamps", "Authentic Assessment"],
      smartPrompt:
        "Co-design customized faculty workshops on AI-resilient curriculum design alongside hands-on student bootcamps focused on verified research and ethical AI productivity.",
      smartResult:
        "Confident faculty, transparent classroom guidelines, and graduates equipped with practical AI fluency.",
    },
  ],
};

export function LivePromptShowcase({ locale }: { locale: SupportedLocale }) {
  const isAr = locale === "ar";
  const prefersReducedMotion = useReducedMotion();

  const items = SCENARIOS[locale];
  const [activeId, setActiveId] = useState<PersonaKey>("student");
  const [mode, setMode] = useState<"smart" | "weak">("smart");
  const [copied, setCopied] = useState(false);

  const current = items.find((i) => i.id === activeId) ?? items[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.smartPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <section className="bg-editorial-dark-grid relative overflow-hidden border-y-[3px] border-[#1A0B33] py-20 text-white sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow-tag-light">INTERACTIVE AI LAB</span>
          <h2 className="mt-3 text-3xl leading-[1.4] font-black tracking-tight text-white sm:text-5xl">
            {isAr ? (
              <>
                جرّب الفرق بنفسك:{" "}
                <span className="word-box">قبل وبعد</span>
              </>
            ) : (
              <>
                See the Difference:{" "}
                <span className="word-box">Live Lab</span>
              </>
            )}
          </h2>
          <p className="mt-4 text-base font-medium text-slate-300 sm:text-lg">
            {isAr
              ? "اختار دورك وشوف إزاي بنحوّل استخدام الذكاء الاصطناعي من أوامر عشوائية لمسار تعلّم وإنتاجية احترافي."
              : "Pick your role and toggle between typical surface prompting and the structured workflows taught in our sessions."}
          </p>
        </div>

        {/* Sliding Persona Tabs */}
        <div className="mt-10 flex flex-wrap justify-center gap-2.5">
          {items.map((tab) => {
            const Icon = tab.icon;
            const active = tab.id === activeId;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveId(tab.id);
                  setCopied(false);
                }}
                className={cn(
                  "relative inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-extrabold transition-colors",
                  active
                    ? "text-white"
                    : "border border-slate-700 bg-[#221245]/80 text-slate-300 hover:border-slate-500 hover:text-white"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="persona-lab-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-full border-2 border-white bg-[#7C3AED] shadow-[0_0_24px_rgba(124,58,237,0.55)]"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4" aria-hidden="true" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Interactive Stage Card */}
        <div className="mt-10 overflow-hidden rounded-[28px] border-2 border-slate-700/90 bg-[#221245] shadow-[0_28px_60px_-20px_rgba(0,0,0,0.65)]">
          {/* Top Window Bar + Before/After Switch */}
          <div className="flex flex-col items-center justify-between gap-4 border-b border-slate-800 bg-[#1A0B33] px-5 py-4 sm:flex-row sm:px-7">
            <div className="flex items-center gap-2" dir="ltr">
              <span className="h-3 w-3 rounded-full bg-rose-500" />
              <span className="h-3 w-3 rounded-full bg-amber-400" />
              <span className="h-3 w-3 rounded-full bg-emerald-400" />
              <span className="ms-2 font-mono text-xs font-bold text-slate-400">
                workflow-studio.ai
              </span>
            </div>

            {/* Mode Switcher */}
            <div className="inline-flex rounded-full border border-slate-700 bg-[#221245] p-1">
              <button
                type="button"
                onClick={() => setMode("weak")}
                className={cn(
                  "relative rounded-full px-4 py-1.5 text-xs font-extrabold transition-colors",
                  mode === "weak"
                    ? "bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/50"
                    : "text-slate-400 hover:text-white"
                )}
              >
                {isAr ? "❌ الأمر التقليدي" : "❌ Typical Prompt"}
              </button>
              <button
                type="button"
                onClick={() => setMode("smart")}
                className={cn(
                  "relative inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-extrabold transition-colors",
                  mode === "smart"
                    ? "bg-[#7C3AED] text-white shadow-sm"
                    : "text-slate-400 hover:text-white"
                )}
              >
                <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {isAr ? "⚡ هندسة الأمر الصح" : "⚡ Engineered Workflow"}
                </span>
              </button>
            </div>
          </div>

          {/* Animated Body */}
          <div className="p-6 sm:p-9">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${current.id}-${mode}`}
                initial={
                  prefersReducedMotion ? false : { opacity: 0, y: 14, scale: 0.99 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={
                  prefersReducedMotion
                    ? undefined
                    : { opacity: 0, y: -12, scale: 0.99 }
                }
                transition={{ duration: 0.24, ease: "easeOut" }}
                className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-center"
              >
                {/* Prompt Side */}
                <div className="lg:col-span-7">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 text-sm font-black",
                        mode === "smart" ? "text-[#C4B5FD]" : "text-rose-400"
                      )}
                    >
                      {mode === "smart" ? (
                        <Sparkles className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <XCircle className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>
                        {mode === "smart"
                          ? current.smartTitle
                          : current.weakTitle}
                      </span>
                    </span>

                    {mode === "smart" && (
                      <button
                        type="button"
                        onClick={handleCopy}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#1A0B33] px-3 py-1.5 text-xs font-bold text-slate-200 transition-colors hover:border-[#7C3AED] hover:text-white"
                      >
                        {copied ? (
                          <>
                            <Check
                              className="h-3.5 w-3.5 text-emerald-400"
                              aria-hidden="true"
                            />
                            <span>{isAr ? "تم النسخ" : "Copied"}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{isAr ? "انسخ القالب" : "Copy Prompt"}</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  {/* Anatomy Pills when Smart */}
                  {mode === "smart" && (
                    <div className="mt-3.5 flex flex-wrap gap-2">
                      {current.smartTags.map((tag, idx) => (
                        <motion.span
                          key={tag}
                          initial={
                            prefersReducedMotion
                              ? false
                              : { opacity: 0, scale: 0.85 }
                          }
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: idx * 0.05 }}
                          className="rounded-full border border-violet-400/30 bg-violet-500/15 px-3 py-1 text-xs font-extrabold text-[#C4B5FD]"
                        >
                          ✦ {tag}
                        </motion.span>
                      ))}
                    </div>
                  )}

                  <div
                    className={cn(
                      "mt-4 rounded-2xl border-2 p-5 text-sm leading-[1.95] font-semibold sm:text-base",
                      mode === "smart"
                        ? "border-[#7C3AED] bg-[#1A0B33] text-white shadow-[0_0_30px_-12px_rgba(124,58,237,0.5)]"
                        : "border-rose-500/40 bg-rose-950/20 text-rose-100"
                    )}
                  >
                    &ldquo;
                    {mode === "smart" ? current.smartPrompt : current.weakPrompt}
                    &rdquo;
                  </div>

                  {mode === "weak" && (
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setMode("smart")}
                      className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-4 py-2.5 text-xs font-extrabold text-white"
                    >
                      <Wand2 className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {isAr
                          ? "حوّله الآن لطريقة احترافية ⚡"
                          : "Transform into Engineered Workflow ⚡"}
                      </span>
                    </motion.button>
                  )}
                </div>

                {/* Outcome Side */}
                <div className="lg:col-span-5">
                  <div
                    className={cn(
                      "rounded-2xl border p-6",
                      mode === "smart"
                        ? "border-emerald-500/30 bg-emerald-500/10"
                        : "border-slate-800 bg-[#1A0B33]/80"
                    )}
                  >
                    <div className="flex items-center gap-2">
                      {mode === "smart" ? (
                        <CheckCircle2
                          className="h-5 w-5 text-emerald-400"
                          aria-hidden="true"
                        />
                      ) : (
                        <XCircle
                          className="h-5 w-5 text-rose-400"
                          aria-hidden="true"
                        />
                      )}
                      <h3 className="text-base font-black text-white">
                        {isAr ? "النتيجة التعليمية:" : "Learning Outcome:"}
                      </h3>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed font-medium text-slate-200">
                      {mode === "smart"
                        ? current.smartResult
                        : current.weakResult}
                    </p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
