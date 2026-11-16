import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  ArrowRight,
  Building2,
  Code2,
  Cpu,
  GraduationCap,
  Presentation,
  Users,
} from "lucide-react";
import { Link } from "@/i18n/routing";
import { PortraitFrame } from "@/components/ui/portrait-frame";
import {
  HeroKineticCopy,
  HeroPillarCards,
} from "@/components/home/hero-kinetic-copy";
import { MarqueeStrip } from "@/components/home/marquee-strip";
import { LivePromptShowcase } from "@/components/home/live-prompt-showcase";
import { InteractiveTimeline } from "@/components/home/interactive-timeline";
import { ImpactFanShowcase } from "@/components/home/impact-fan-showcase";
import { StudentFeedbackSection } from "@/components/home/student-feedback-section";
import {
  StaggerGrid,
  StaggerItem,
  TiltCard,
} from "@/components/ui/motion-primitives";
import { Reveal } from "@/components/ui/reveal";
import { ProgramCard } from "@/components/training/program-card";
import { ResourceCard } from "@/components/resources/resource-card";
import { FinalCtaSection } from "@/components/home/final-cta-section";
import { siteConfig } from "@/content/profile/site-config";
import { getVerifiedMetrics } from "@/content/profile/metrics";
import {
  impactGalleryItems,
  selectedProjects,
  verifiedTestimonials,
} from "@/content/profile/impact";
import { getTrainingPrograms } from "@/content/training/programs";
import {
  getResources,
  resourceCategoryLabels,
} from "@/content/resources/articles";
import {
  buildLocalizedMetadata,
  buildPersonJsonLd,
  buildWebSiteJsonLd,
} from "@/lib/seo/metadata";
import type { ResourceCategoryKey, SupportedLocale } from "@/types";

type HomePageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: HomePageProps): Promise<Metadata> {
  const { locale } = await params;
  const typedLocale = locale as SupportedLocale;
  const t = await getTranslations({
    locale: typedLocale,
    namespace: "metadata",
  });

  return buildLocalizedMetadata({
    locale: typedLocale,
    pathname: "",
    title: t("homeTitle"),
    description: t("siteDescription"),
  });
}

const CATEGORY_PREVIEW_KEYS: ResourceCategoryKey[] = [
  "ai-tools",
  "prompt-engineering",
  "ai-for-students",
  "ai-for-educators",
  "ai-productivity",
  "tutorials-guides",
];

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  const typedLocale = locale as SupportedLocale;
  const isAr = typedLocale === "ar";
  setRequestLocale(typedLocale);

  const tHero = await getTranslations("hero");
  const tSocial = await getTranslations("socialProof");
  const tAudience = await getTranslations("audience");
  const tTraining = await getTranslations("training");
  const tResources = await getTranslations("resources");
  const tImpact = await getTranslations("impact");
  const tAbout = await getTranslations("aboutPreview");

  const verifiedMetrics = getVerifiedMetrics();
  const programs = getTrainingPrograms(typedLocale);
  const resources = getResources(typedLocale).slice(0, 6);
  const personJsonLd = buildPersonJsonLd(typedLocale);
  const websiteJsonLd = buildWebSiteJsonLd(typedLocale);

  const timelineSteps = isAr
    ? [
        {
          num: "01",
          badge: "الأهم",
          title: "تطبيق عملي من أول دقيقة — مش شرائح نظرية",
          desc: "كل ورشة أو دليل مبني حوالين مهام حقيقية: تفكيك محاضرة صعبة، بناء Rubric تقييم، أو تصميم مسار مذاكرة وإنتاجية قابل للتنفيذ فوراً.",
        },
        {
          num: "02",
          title: "وضوح تام بدون تعقيد تقني",
          desc: "سواء كنت طالباً أو معلماً بدون خلفية برمجية، بنشرح إزاي النماذج بتفكر وتغلط بلغة واضحة ومباشرة.",
        },
        {
          num: "03",
          title: "قوالب Prompts ومسارات عمل جاهزة",
          desc: "مش قوائم أوامر محفوظة؛ هتبني إطار تفكير وقوالب عملية تعيد استخدامها في دراستك وتدريسك كل أسبوع.",
        },
        {
          num: "04",
          title: "نزاهة أكاديمية وتفكير نقدي",
          desc: "الهدف إن الذكاء الاصطناعي يقوّي عقلك وشغلك مش يلغيه — مع التزام كامل بأخلاقيات البحث والتعلّم.",
        },
      ]
    : [
        {
          num: "01",
          badge: "Core Focus",
          title: "Hands-On From Minute One — Never Passive Slides",
          desc: "Every workshop and guide is built around real tasks: unpacking dense lectures, drafting clear rubrics, or structuring calm weekly workflows.",
        },
        {
          num: "02",
          title: "Clarity Without Technical Jargon",
          desc: "Whether you teach humanities or study engineering, learn how AI models actually reason and fail in clear, everyday language.",
        },
        {
          num: "03",
          title: "Reusable Prompt Frameworks & Workflows",
          desc: "Move beyond copy-paste prompt lists and build structured systems you can reuse every week in study and teaching.",
        },
        {
          num: "04",
          title: "Academic Integrity & Critical Thinking",
          desc: "AI should sharpen human judgment—never replace it. Every workflow respects academic honesty and source verification.",
        },
      ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([personJsonLd, websiteJsonLd]),
        }}
      />

      {/* ================= SECTION 2 & 3: KINETIC STUDIO HERO + 3D STAGE + VELOCITY MARQUEE ================= */}
      <section className="bg-brand-aurora relative overflow-hidden pt-10 pb-8 sm:pt-14 sm:pb-12">
        {/* Ambient brand glows */}
        <div
          aria-hidden="true"
          className="halftone-white pointer-events-none absolute inset-0 opacity-45 [mask-image:radial-gradient(85%_75%_at_50%_45%,#000,transparent)]"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Kinetic Hero Copy */}
            <div className="lg:col-span-7">
              <HeroKineticCopy
                isAr={isAr}
                tone="dark"
                description={tHero("description")}
                primaryCta={tHero("primaryCta")}
                secondaryCta={tHero("secondaryCta")}
              />
            </div>

            {/* 3D Interactive Portrait Stage */}
            <div className="lg:col-span-5">
              <PortraitFrame
                imagePath={siteConfig.portraits.heroPortraitPath}
                alt={siteConfig.personName[typedLocale]}
                locale={typedLocale}
                mode="hero"
                priority
              />
            </div>
          </div>

          {/* SECTION 3: SOCIAL PROOF / TACTILE 3D FOCUS CARDS */}
          <div className="mt-16 sm:mt-20">
            {verifiedMetrics.length > 0 ? (
              <StaggerGrid className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {verifiedMetrics.map((metric) => (
                  <StaggerItem key={metric.id}>
                    <TiltCard maxTilt={6}>
                      <div className="neo-card p-6 text-center">
                        <b
                          dir="ltr"
                          className="block text-4xl font-black text-[#7C3AED]"
                        >
                          {metric.value}
                        </b>
                        <span className="mt-2 block text-sm font-extrabold text-[#1A0B33]">
                          {metric.label[typedLocale]}
                        </span>
                      </div>
                    </TiltCard>
                  </StaggerItem>
                ))}
              </StaggerGrid>
            ) : (
              <HeroPillarCards
                pillars={[
                  {
                    code: "01",
                    title: tSocial("pillars.p1Title"),
                    desc: tSocial("pillars.p1Desc"),
                  },
                  {
                    code: "02",
                    title: tSocial("pillars.p2Title"),
                    desc: tSocial("pillars.p2Desc"),
                  },
                  {
                    code: "03",
                    title: tSocial("pillars.p3Title"),
                    desc: tSocial("pillars.p3Desc"),
                  },
                  {
                    code: "04",
                    title: tSocial("pillars.p4Title"),
                    desc: tSocial("pillars.p4Desc"),
                  },
                ]}
              />
            )}
          </div>
        </div>

        {/* Scroll-Velocity-Reactive Poster Marquee Strip */}
        <MarqueeStrip />
      </section>

      {/* ================= SECTION 4: AUDIENCE SELECTOR ================= */}
      <section className="bg-white py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <span className="eyebrow-tag">AUDIENCE PATHWAYS</span>
              <h2 className="mt-3 text-3xl leading-[1.4] font-black tracking-tight text-[#1A0B33] sm:text-5xl">
                {isAr ? (
                  <>
                    الذكاء الاصطناعي{" "}
                    <span className="word-box -rotate-1">لكل فرد</span> في
                    التعليم
                  </>
                ) : (
                  <>
                    AI for <span className="word-box -rotate-1">Everyone</span>{" "}
                    in Education.
                  </>
                )}
              </h2>
              <p className="mt-4 text-base font-semibold text-[#7A6A96] sm:text-lg">
                {tAudience("description")}
              </p>
            </div>
          </Reveal>

          <StaggerGrid className="mt-14 grid grid-cols-1 gap-7 lg:grid-cols-3">
            {/* Card 1: Students */}
            <StaggerItem className="h-full">
              <TiltCard maxTilt={6} className="h-full rounded-[22px]">
                <Link
                  href="/students"
                  className="neo-card group relative flex h-full flex-col justify-between overflow-hidden p-8"
                >
                  <span
                    aria-hidden="true"
                    dir="ltr"
                    className="pointer-events-none absolute -top-4 end-4 text-7xl font-black text-slate-100 transition-transform duration-300 group-hover:scale-110 group-hover:text-violet-50"
                  >
                    01
                  </span>

                  <div className="relative z-10">
                    <div className="grid h-13 w-13 place-items-center rounded-2xl border-2 border-[#1A0B33] bg-violet-50 text-[#7C3AED] transition-transform duration-200 group-hover:-rotate-6">
                      <GraduationCap className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h3 className="mt-6 text-2xl font-black text-[#1A0B33]">
                      {tAudience("students.title")}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed font-semibold text-[#7A6A96]">
                      {tAudience("students.description")}
                    </p>
                  </div>

                  <div className="relative z-10 mt-8 inline-flex items-center gap-2 border-t border-dashed border-[#E7DFF4] pt-4 text-sm font-black text-[#7C3AED]">
                    <span>{tAudience("students.cta")}</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-1.5 rtl:rotate-180 rtl:group-hover:-translate-x-1.5"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              </TiltCard>
            </StaggerItem>

            {/* Card 2: Educators — Featured Electric Blue Card */}
            <StaggerItem className="h-full">
              <TiltCard maxTilt={6} glare={false} className="h-full rounded-[22px]">
                <Link
                  href="/educators"
                  className="group relative flex h-full flex-col justify-between overflow-hidden rounded-[22px] border-[3px] border-[#1A0B33] bg-[#7C3AED] p-8 text-white shadow-[8px_8px_0_#1A0B33] transition-shadow duration-200 hover:shadow-[12px_12px_0_#1A0B33]"
                >
                  <span
                    aria-hidden="true"
                    dir="ltr"
                    className="pointer-events-none absolute -top-4 end-4 text-7xl font-black text-white/15 transition-transform duration-300 group-hover:scale-110"
                  >
                    02
                  </span>

                  <div className="relative z-10">
                    <div className="grid h-13 w-13 place-items-center rounded-2xl border-2 border-[#1A0B33] bg-white text-[#7C3AED] transition-transform duration-200 group-hover:rotate-6">
                      <Presentation className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h3 className="mt-6 text-2xl font-black text-white">
                      {tAudience("educators.title")}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed font-semibold text-white/90">
                      {tAudience("educators.description")}
                    </p>
                  </div>

                  <div className="relative z-10 mt-8 inline-flex items-center gap-2 border-t border-dashed border-white/25 pt-4 text-sm font-black text-white">
                    <span>{tAudience("educators.cta")}</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-1.5 rtl:rotate-180 rtl:group-hover:-translate-x-1.5"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              </TiltCard>
            </StaggerItem>

            {/* Card 3: Institutions — Deep Ink Navy Card */}
            <StaggerItem className="h-full">
              <TiltCard maxTilt={6} glare={false} className="h-full rounded-[22px]">
                <Link
                  href="/institutions"
                  className="group relative flex h-full flex-col justify-between overflow-hidden rounded-[22px] border-2 border-[#1A0B33] bg-[#1A0B33] p-8 text-white shadow-[6px_6px_0_#7C3AED] transition-shadow duration-200 hover:shadow-[10px_10px_0_#7C3AED]"
                >
                  <span
                    aria-hidden="true"
                    dir="ltr"
                    className="pointer-events-none absolute -top-4 end-4 text-7xl font-black text-white/10 transition-transform duration-300 group-hover:scale-110"
                  >
                    03
                  </span>

                  <div className="relative z-10">
                    <div className="grid h-13 w-13 place-items-center rounded-2xl border border-violet-400/30 bg-[#7C3AED] text-white transition-transform duration-200 group-hover:-rotate-6">
                      <Building2 className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h3 className="mt-6 text-2xl font-black text-white">
                      {tAudience("institutions.title")}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed font-semibold text-slate-300">
                      {tAudience("institutions.description")}
                    </p>
                  </div>

                  <div className="relative z-10 mt-8 inline-flex items-center gap-2 border-t border-dashed border-slate-800 pt-4 text-sm font-black text-[#C4B5FD] group-hover:text-white">
                    <span>{tAudience("institutions.cta")}</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-1.5 rtl:rotate-180 rtl:group-hover:-translate-x-1.5"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              </TiltCard>
            </StaggerItem>
          </StaggerGrid>
        </div>
      </section>

      {/* ================= INTERACTIVE LIVE AI PROMPT LAB ================= */}
      <LivePromptShowcase locale={typedLocale} />

      {/* ================= SECTION 5: FEATURED TRAINING PROGRAMS (ROUNDED STUDIO CONTAINER) ================= */}
      <section className="px-2.5 pt-20 sm:px-5 sm:pt-24">
        <div className="bg-grid-paper-soft mx-auto max-w-[1360px] overflow-hidden rounded-[32px] border border-[#E7DFF4] py-20 sm:rounded-[40px] sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="mx-auto max-w-2xl text-center">
                <span className="eyebrow-tag">TRAINING PROGRAMS</span>
                <h2 className="mt-3 text-3xl leading-[1.4] font-black tracking-tight text-[#1A0B33] sm:text-5xl">
                  {isAr ? (
                    <>
                      تعلّم الذكاء الاصطناعي{" "}
                      <span className="text-[#7C3AED]">بالتنفيذ العملي</span>
                    </>
                  ) : (
                    <>
                      Learn AI <span className="text-[#7C3AED]">by Doing.</span>
                    </>
                  )}
                </h2>
                <p className="mt-4 text-base font-semibold text-[#7A6A96] sm:text-lg">
                  {tTraining("homeDescription")}
                </p>
              </div>
            </Reveal>

            <StaggerGrid className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {programs.map((program) => (
                <StaggerItem key={program.slug} className="h-full">
                  <ProgramCard program={program} />
                </StaggerItem>
              ))}
            </StaggerGrid>

            <div className="mt-12 flex flex-col items-center justify-center gap-4 text-center">
              <p className="max-w-xl text-xs font-bold text-[#7A6A96]">
                {tTraining("conceptNotice")}
              </p>
              <Link
                href="/training"
                className="neo-btn-ghost inline-flex items-center gap-2 rounded-2xl px-7 py-3.5 text-sm font-extrabold"
              >
                <span>{tTraining("viewAll")}</span>
                <ArrowRight
                  className="h-4 w-4 rtl:rotate-180"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================= SCROLL-DRIVEN LASER TIMELINE ================= */}
      <InteractiveTimeline
        eyebrow="HOW WE WORK"
        isAr={isAr}
        steps={timelineSteps}
      />

      {/* ================= SECTION 6: LEARNING RESOURCES ================= */}
      <section className="bg-grid-paper border-t border-[#E7DFF4] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <span className="eyebrow-tag">FREE RESOURCES</span>
              <h2 className="mt-3 text-3xl leading-[1.4] font-black tracking-tight text-[#1A0B33] sm:text-5xl">
                {isAr ? (
                  <>
                    مكتبة التعلّم <span className="word-box">المجانية</span>
                  </>
                ) : (
                  <>
                    Learn <span className="word-box">Something New.</span>
                  </>
                )}
              </h2>
              <p className="mt-4 text-base font-semibold text-[#7A6A96] sm:text-lg">
                {tResources("homeDescription")}
              </p>
            </div>
          </Reveal>

          <div className="mt-8 flex flex-wrap justify-center gap-2">
            {CATEGORY_PREVIEW_KEYS.map((key) => (
              <Link
                key={key}
                href={`/resources?category=${key}`}
                className="rounded-full border-[1.5px] border-[#1A0B33] bg-white px-4 py-1.5 text-xs font-extrabold text-[#1A0B33] transition-all hover:-translate-y-0.5 hover:bg-[#1A0B33] hover:text-white"
              >
                {resourceCategoryLabels[key][typedLocale]}
              </Link>
            ))}
          </div>

          <StaggerGrid className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {resources.map((resource) => (
              <StaggerItem key={resource.slug} className="h-full">
                <ResourceCard resource={resource} />
              </StaggerItem>
            ))}
          </StaggerGrid>

          <div className="mt-12 text-center">
            <Link
              href="/resources"
              className="neo-btn-blue inline-flex items-center gap-2 rounded-2xl px-7 py-3.5 text-sm font-extrabold"
            >
              <span>{tResources("exploreAll")}</span>
              <ArrowRight
                className="h-4 w-4 rtl:rotate-180"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </section>

      {/* ================= SECTION 7: 3D FANNED PROJECTS & IMPACT SHOWCASE ================= */}
      <ImpactFanShowcase
        locale={typedLocale}
        title={tImpact("title")}
        description={tImpact("description")}
        galleryItems={impactGalleryItems}
        projects={selectedProjects}
      />

      {/* ================= SECTION 7.5: REAL STUDENT & PARTICIPANT FEEDBACK ================= */}
      <StudentFeedbackSection
        locale={typedLocale}
        testimonials={verifiedTestimonials}
      />

      {/* ================= SECTION 8: ABOUT PREVIEW ================= */}
      <section className="bg-white py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <PortraitFrame
                imagePath={siteConfig.portraits.aboutPortraitPath}
                alt={siteConfig.personName[typedLocale]}
                locale={typedLocale}
                mode="about"
              />
            </div>

            <div className="lg:col-span-7">
              <Reveal>
                <span className="eyebrow-tag">ABOUT YEHIA</span>
                <h2 className="mt-3 text-3xl leading-[1.38] font-black tracking-tight text-[#1A0B33] sm:text-5xl">
                  {tAbout("title")}
                </h2>
                <p className="mt-5 text-base leading-[1.95] font-semibold text-[#5A4B7C] sm:text-lg">
                  {tAbout("description")}
                </p>

                <StaggerGrid className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {[
                    { icon: GraduationCap, label: tAbout("highlights.h1") },
                    { icon: Code2, label: tAbout("highlights.h2") },
                    { icon: Cpu, label: tAbout("highlights.h3") },
                    { icon: Users, label: tAbout("highlights.h4") },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <StaggerItem key={item.label}>
                        <div className="group flex items-center gap-3.5 rounded-2xl border-2 border-[#1A0B33] bg-[#F7F3FC] px-4 py-3.5 shadow-[4px_4px_0_#1A0B33] transition-transform duration-200 hover:-translate-y-1 hover:bg-white">
                          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#7C3AED] text-white transition-transform duration-200 group-hover:rotate-6">
                            <Icon className="h-5 w-5" aria-hidden="true" />
                          </div>
                          <span className="text-sm font-black text-[#1A0B33]">
                            {item.label}
                          </span>
                        </div>
                      </StaggerItem>
                    );
                  })}
                </StaggerGrid>

                <div className="mt-10">
                  <Link
                    href="/about"
                    className="neo-btn-blue inline-flex items-center gap-2 rounded-2xl px-7 py-4 text-sm font-extrabold"
                  >
                    <span>{tAbout("cta")}</span>
                    <ArrowRight
                      className="h-4 w-4 rtl:rotate-180"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ================= SECTION 9: HIGH-IMPACT FINAL CTA ================= */}
      <FinalCtaSection />
    </>
  );
}
