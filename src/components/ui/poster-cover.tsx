import { cn } from "@/lib/utils";

type PosterCoverSpec = {
  theme: "dark" | "blue" | "grid";
  glyph: string;
  line1: string;
  boxed: string;
  tag: string;
};

const POSTER_SPECS: Record<string, PosterCoverSpec> = {
  // Training Slugs
  "introduction-to-generative-ai": {
    theme: "dark",
    glyph: "01",
    line1: "GENERATIVE",
    boxed: "AI 101",
    tag: "• FOUNDATIONS",
  },
  "practical-prompt-engineering": {
    theme: "blue",
    glyph: "02",
    line1: "PROMPT",
    boxed: "CRAFT",
    tag: "• FRAMEWORKS",
  },
  "ai-for-university-life": {
    theme: "grid",
    glyph: "03",
    line1: "CAMPUS",
    boxed: "SMART AI",
    tag: "• UNIVERSITY",
  },
  "ai-productivity-and-study-workflows": {
    theme: "dark",
    glyph: "04",
    line1: "STUDY",
    boxed: "WORKFLOW",
    tag: "• PRODUCTIVITY",
  },
  "ai-tools-for-educators": {
    theme: "blue",
    glyph: "05",
    line1: "EDUCATOR",
    boxed: "TOOLKIT",
    tag: "• TEACHING",
  },
  "ai-for-teaching-and-learning": {
    theme: "grid",
    glyph: "06",
    line1: "LEARNING",
    boxed: "DESIGN",
    tag: "• PEDAGOGY",
  },

  // Resource Slugs
  "how-to-choose-the-right-ai-tool-for-learning": {
    theme: "grid",
    glyph: "AI",
    line1: "RIGHT",
    boxed: "AI STACK",
    tag: "• AI TOOLS",
  },
  "context-first-prompting-framework": {
    theme: "dark",
    glyph: "⌘",
    line1: "CONTEXT",
    boxed: "FIRST",
    tag: "• PROMPTING",
  },
  "ethical-ai-study-workflows-for-university-students": {
    theme: "blue",
    glyph: "★",
    line1: "ETHICAL",
    boxed: "STUDY",
    tag: "• STUDENTS",
  },
  "designing-lesson-plans-and-rubrics-with-ai": {
    theme: "dark",
    glyph: "✦",
    line1: "LESSON",
    boxed: "RUBRICS",
    tag: "• EDUCATORS",
  },
  "building-a-calm-weekly-learning-workflow": {
    theme: "grid",
    glyph: "⚡",
    line1: "WEEKLY",
    boxed: "SYSTEM",
    tag: "• WORKFLOWS",
  },
  "step-by-step-critique-the-ai-classroom-activity": {
    theme: "blue",
    glyph: "?!",
    line1: "CRITIQUE",
    boxed: "THE AI",
    tag: "• CLASSROOM LAB",
  },
};

type PosterCoverProps = {
  slug: string;
  badgeText?: string;
  className?: string;
};

export function PosterCover({ slug, badgeText, className }: PosterCoverProps) {
  const spec = POSTER_SPECS[slug] ?? {
    theme: "dark",
    glyph: "AI",
    line1: "PRACTICAL",
    boxed: "LEARNING",
    tag: "• YH PLATFORM",
  };

  const isDark = spec.theme === "dark";
  const isBlue = spec.theme === "blue";
  const isGrid = spec.theme === "grid";

  return (
    <div
      dir="ltr"
      className={cn(
        "relative flex aspect-[16/9.4] w-full flex-col justify-between overflow-hidden p-5 select-none transition-transform duration-500 group-hover:scale-[1.03]",
        isDark && "bg-[#1A0B33] text-white",
        isBlue && "bg-[#7C3AED] text-white",
        isGrid && "bg-grid-paper text-[#1A0B33]",
        className
      )}
    >
      {/* Halftone corner accent */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -right-6 -bottom-6 h-28 w-28 rounded-full opacity-55",
          isGrid ? "halftone-blue" : "halftone-white"
        )}
      />

      {/* Giant Watermarked Glyph */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -top-7 -left-4 text-[158px] leading-none font-black tracking-tighter",
          isDark && "text-[#7C3AED]/25",
          isBlue && "text-white/18",
          isGrid && "text-[#7C3AED]/14"
        )}
      >
        {spec.glyph}
      </span>

      {/* Top Metadata Row */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <span
          className={cn(
            "text-[10.5px] font-black tracking-[0.12em] uppercase",
            isDark && "text-[#C4B5FD]",
            isBlue && "text-white/90",
            isGrid && "text-[#7C3AED]"
          )}
        >
          {spec.tag}
        </span>

        {badgeText && (
          <span
            dir="auto"
            className={cn(
              "rounded-full px-3 py-1 text-[11px] font-extrabold",
              isDark && "border border-white/15 bg-white/10 text-white",
              isBlue && "bg-[#1A0B33] text-white",
              isGrid && "border-2 border-[#1A0B33] bg-white text-[#1A0B33]"
            )}
          >
            {badgeText}
          </span>
        )}
      </div>

      {/* Poster Headline */}
      <div className="relative z-10 text-right">
        <p className="text-[28px] leading-[1.05] font-black tracking-tight sm:text-[32px]">
          {spec.line1}
          <br />
          <span
            className={cn(
              "mt-1 inline-block px-2.5 py-0.5",
              isDark && "bg-[#7C3AED] text-white",
              isBlue && "bg-white text-[#7C3AED]",
              isGrid && "bg-[#1A0B33] text-white"
            )}
          >
            {spec.boxed}
          </span>
        </p>
      </div>
    </div>
  );
}
