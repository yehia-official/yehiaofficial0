import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { Link } from "@/i18n/routing";
import { Reveal } from "@/components/ui/reveal";
import {
  StaggerGrid,
  StaggerItem,
  TiltCard,
} from "@/components/ui/motion-primitives";
import { ProgramCard } from "@/components/training/program-card";
import { ResourceCard } from "@/components/resources/resource-card";
import { FaqSection } from "@/components/audience/faq-section";
import { FinalCtaSection } from "@/components/home/final-cta-section";
import { studentsPageContent } from "@/content/audience/pages-data";
import { getTrainingProgramsByAudience } from "@/content/training/programs";
import { getResourcesByAudience } from "@/content/resources/articles";
import { buildLocalizedMetadata } from "@/lib/seo/metadata";
import type { SupportedLocale } from "@/types";

type StudentsPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: StudentsPageProps): Promise<Metadata> {
  const { locale } = await params;
  const typedLocale = locale as SupportedLocale;
  const t = await getTranslations({
    locale: typedLocale,
    namespace: "metadata",
  });

  return buildLocalizedMetadata({
    locale: typedLocale,
    pathname: "/students",
    title: t("studentsTitle"),
    description: t("studentsDescription"),
  });
}

export default async function StudentsPage({ params }: StudentsPageProps) {
  const { locale } = await params;
  const typedLocale = locale as SupportedLocale;
  setRequestLocale(typedLocale);

  const tTraining = await getTranslations("training");
  const tResources = await getTranslations("resources");
  const copy = studentsPageContent[typedLocale];
  const studentPrograms = getTrainingProgramsByAudience(
    typedLocale,
    "students"
  );
  const studentResources = getResourcesByAudience(typedLocale, "students");

  return (
    <>
      {/* 1. Studio Grid Hero */}
      <section className="bg-grid-paper border-b-2 border-[#1A0B33] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-3xl">
              <span className="eyebrow-tag">{copy.eyebrow}</span>
              <h1 className="mt-4 text-4xl leading-[1.35] font-black tracking-tight text-[#1A0B33] sm:text-5xl">
                {copy.title}
              </h1>
              <p className="mt-5 text-base leading-[1.95] font-semibold text-[#5A4B7C] sm:text-lg">
                {copy.subtitle}
              </p>

              <div className="mt-8 flex flex-wrap gap-3.5">
                <a
                  href="#recommended-programs"
                  className="neo-btn-blue inline-flex items-center justify-center gap-2 rounded-2xl px-7 py-4 text-sm font-extrabold"
                >
                  <span>{copy.primaryCta}</span>
                  <ArrowRight
                    className="h-4 w-4 rtl:rotate-180"
                    aria-hidden="true"
                  />
                </a>
                <a
                  href="#student-resources"
                  className="neo-btn-ghost inline-flex items-center justify-center gap-2 rounded-2xl px-7 py-4 text-sm font-extrabold"
                >
                  <BookOpen className="h-4 w-4 text-[#7C3AED]" aria-hidden="true" />
                  <span>{copy.secondaryCta}</span>
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 2. Future of Learning + Academic Integrity Card */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7">
              <span className="eyebrow-tag">{copy.futureSection.eyebrow}</span>
              <h2 className="mt-3 text-3xl leading-[1.38] font-black tracking-tight text-[#1A0B33]">
                {copy.futureSection.title}
              </h2>
              <div className="mt-5 space-y-4 text-base leading-[1.95] font-semibold text-[#5A4B7C]">
                {copy.futureSection.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </div>

            <div className="rounded-[24px] border-2 border-[#1A0B33] bg-[#1A0B33] p-7 text-white shadow-[8px_8px_0_#7C3AED] lg:col-span-5">
              <div className="flex items-center gap-2.5">
                <ShieldCheck
                  className="h-5 w-5 text-[#C4B5FD]"
                  aria-hidden="true"
                />
                <h3 className="text-lg font-black">
                  {copy.futureSection.integrityTitle}
                </h3>
              </div>
              <ul className="mt-5 space-y-3.5 text-sm leading-relaxed font-medium text-slate-200">
                {copy.futureSection.integrityRules.map((rule) => (
                  <li key={rule} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#C4B5FD]"
                      aria-hidden="true"
                    />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Common Student Challenges */}
      <section className="bg-grid-paper-soft border-y border-[#E7DFF4] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="eyebrow-tag">STUDENT CHALLENGES</span>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-[#1A0B33] sm:text-4xl">
              {copy.challengesTitle}
            </h2>
            <p className="mt-3 text-base font-semibold text-[#7A6A96]">
              {copy.challengesSubtitle}
            </p>
          </div>

          <StaggerGrid className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            {copy.challenges.map((c, idx) => (
              <StaggerItem key={c.title} className="h-full">
                <TiltCard maxTilt={5} className="h-full rounded-[22px]">
                  <div className="neo-card h-full p-7">
                    <span
                      dir="ltr"
                      className="text-xs font-black text-[#7C3AED]"
                    >
                      • CHALLENGE 0{idx + 1}
                    </span>
                    <h3 className="mt-2 text-xl font-black text-[#1A0B33]">
                      {c.title}
                    </h3>
                    <p className="mt-2 text-sm font-semibold text-[#7A6A96]">
                      {c.problem}
                    </p>
                    <div className="mt-4 border-t border-dashed border-[#E7DFF4] pt-4 text-sm font-extrabold text-[#1A0B33]">
                      <span className="text-[#7C3AED]">✦ </span>
                      {c.approach}
                    </div>
                  </div>
                </TiltCard>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 4. AI Skills to Develop */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="eyebrow-tag">CORE SKILLS</span>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-[#1A0B33] sm:text-4xl">
              {copy.skillsTitle}
            </h2>
            <p className="mt-3 text-base font-semibold text-[#7A6A96]">
              {copy.skillsSubtitle}
            </p>
          </div>

          <StaggerGrid className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {copy.skills.map((skill, idx) => (
              <StaggerItem key={skill.title} className="h-full">
                <TiltCard maxTilt={5} className="h-full rounded-[22px]">
                  <div className="h-full rounded-[22px] border-2 border-[#E7DFF4] bg-white p-6 transition-all hover:border-[#1A0B33] hover:shadow-[5px_5px_0_#1A0B33]">
                    <span
                      dir="ltr"
                      className="text-2xl font-black text-[#7C3AED]"
                    >
                      0{idx + 1}
                    </span>
                    <h3 className="mt-2 text-lg font-black text-[#1A0B33]">
                      {skill.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed font-semibold text-[#7A6A96]">
                      {skill.description}
                    </p>
                  </div>
                </TiltCard>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 5. Recommended Training Programs */}
      <section
        id="recommended-programs"
        className="bg-grid-paper-soft border-y border-[#E7DFF4] py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="eyebrow-tag">WORKSHOPS</span>
              <h2 className="mt-2 text-3xl font-black tracking-tight text-[#1A0B33]">
                {tTraining("homeTitle")}
              </h2>
            </div>
            <Link
              href="/training"
              className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#7C3AED]"
            >
              <span>{tTraining("viewAll")}</span>
              <ArrowRight
                className="h-4 w-4 rtl:rotate-180"
                aria-hidden="true"
              />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {studentPrograms.slice(0, 3).map((program) => (
              <ProgramCard key={program.slug} program={program} />
            ))}
          </div>
        </div>
      </section>

      {/* 6. Free Learning Resources */}
      <section id="student-resources" className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="eyebrow-tag">GUIDES</span>
              <h2 className="mt-2 text-3xl font-black tracking-tight text-[#1A0B33]">
                {tResources("homeTitle")}
              </h2>
            </div>
            <Link
              href="/resources"
              className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#7C3AED]"
            >
              <span>{tResources("exploreAll")}</span>
              <ArrowRight
                className="h-4 w-4 rtl:rotate-180"
                aria-hidden="true"
              />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {studentResources.slice(0, 3).map((resource) => (
              <ResourceCard key={resource.slug} resource={resource} />
            ))}
          </div>
        </div>
      </section>

      {/* 7. FAQ */}
      <FaqSection items={copy.faqs} />

      {/* 8. CTA */}
      <FinalCtaSection />
    </>
  );
}
