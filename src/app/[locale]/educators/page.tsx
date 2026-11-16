import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  ArrowRight,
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
import { FinalCtaSection } from "@/components/home/final-cta-section";
import { educatorsPageContent } from "@/content/audience/pages-data";
import { verifiedTestimonials } from "@/content/profile/impact";
import { getTrainingProgramsByAudience } from "@/content/training/programs";
import { getResourcesByAudience } from "@/content/resources/articles";
import { buildLocalizedMetadata } from "@/lib/seo/metadata";
import type { SupportedLocale } from "@/types";

type EducatorsPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: EducatorsPageProps): Promise<Metadata> {
  const { locale } = await params;
  const typedLocale = locale as SupportedLocale;
  const t = await getTranslations({
    locale: typedLocale,
    namespace: "metadata",
  });

  return buildLocalizedMetadata({
    locale: typedLocale,
    pathname: "/educators",
    title: t("educatorsTitle"),
    description: t("educatorsDescription"),
  });
}

export default async function EducatorsPage({ params }: EducatorsPageProps) {
  const { locale } = await params;
  const typedLocale = locale as SupportedLocale;
  setRequestLocale(typedLocale);

  const tTraining = await getTranslations("training");
  const tResources = await getTranslations("resources");
  const tImpact = await getTranslations("impact");
  const copy = educatorsPageContent[typedLocale];

  const educatorPrograms = getTrainingProgramsByAudience(
    typedLocale,
    "educators"
  );
  const educatorResources = getResourcesByAudience(typedLocale, "educators");
  const liveTestimonials = verifiedTestimonials.filter((v) => v.verified);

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
                  href="#educator-programs"
                  className="neo-btn-blue inline-flex items-center justify-center gap-2 rounded-2xl px-7 py-4 text-sm font-extrabold"
                >
                  <span>{copy.primaryCta}</span>
                  <ArrowRight
                    className="h-4 w-4 rtl:rotate-180"
                    aria-hidden="true"
                  />
                </a>
                <Link
                  href="/contact?type=training"
                  className="neo-btn-ghost inline-flex items-center justify-center gap-2 rounded-2xl px-7 py-4 text-sm font-extrabold"
                >
                  <span>{copy.secondaryCta}</span>
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 2. Challenges in Modern Education */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="eyebrow-tag">MODERN CLASSROOMS</span>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-[#1A0B33] sm:text-4xl">
              {copy.challengesTitle}
            </h2>
            <p className="mt-3 text-base font-semibold text-[#7A6A96]">
              {copy.challengesSubtitle}
            </p>
          </div>

          <StaggerGrid className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            {copy.challenges.map((item, idx) => (
              <StaggerItem key={item.title} className="h-full">
                <TiltCard maxTilt={5} className="h-full rounded-[22px]">
                  <div className="neo-card h-full p-7">
                    <span
                      dir="ltr"
                      className="text-2xl font-black text-[#7C3AED]"
                    >
                      0{idx + 1}
                    </span>
                    <h3 className="mt-2 text-xl font-black text-[#1A0B33]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed font-semibold text-[#7A6A96]">
                      {item.description}
                    </p>
                  </div>
                </TiltCard>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 3 & 5. How AI Helps Educators + Practical Use Cases */}
      <section className="bg-editorial-dark-grid border-y-2 border-[#1A0B33] py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="eyebrow-tag-light">EDUCATOR WORKFLOWS</span>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl">
              {copy.howAiHelpsTitle}
            </h2>
            <p className="mt-3 text-base font-medium text-slate-300">
              {copy.howAiHelpsSubtitle}
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {copy.useCases.map((useCase) => (
              <div
                key={useCase.title}
                className="rounded-[22px] border-2 border-slate-800 bg-[#221245] p-6 transition-all hover:-translate-y-1 hover:border-[#7C3AED]"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="mt-1 h-5 w-5 shrink-0 text-[#C4B5FD]"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-lg font-black text-white">
                      {useCase.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed font-medium text-slate-300">
                      {useCase.summary}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Training Programs */}
      <section id="educator-programs" className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="eyebrow-tag">TRAINING</span>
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
            {educatorPrograms.slice(0, 3).map((program) => (
              <ProgramCard key={program.slug} program={program} />
            ))}
          </div>
        </div>
      </section>

      {/* 6. Learning Resources */}
      <section className="bg-grid-paper-soft border-t border-[#E7DFF4] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="eyebrow-tag">FREE GUIDES</span>
              <h2 className="mt-2 text-3xl font-black tracking-tight text-[#1A0B33]">
                {tResources("homeTitle")}
              </h2>
            </div>
            <Link
              href="/resources?category=ai-for-educators"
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
            {educatorResources.slice(0, 3).map((resource) => (
              <ResourceCard key={resource.slug} resource={resource} />
            ))}
          </div>
        </div>
      </section>

      {/* 7. Verified Testimonials */}
      <section className="border-t border-[#E7DFF4] bg-white py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          {liveTestimonials.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {liveTestimonials.map((item) => (
                <blockquote key={item.id} className="neo-card p-6">
                  <p className="text-sm leading-relaxed font-semibold text-[#1A0B33]">
                    &ldquo;{item.quote[typedLocale]}&rdquo;
                  </p>
                  <footer className="mt-4 text-xs font-bold text-[#7A6A96]">
                    <strong className="text-[#1A0B33]">
                      {item.authorName[typedLocale]}
                    </strong>{" "}
                    — {item.authorRole[typedLocale]}
                  </footer>
                </blockquote>
              ))}
            </div>
          ) : (
            <div className="neo-card flex flex-col items-start justify-between gap-4 p-7 sm:flex-row sm:items-center">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 text-base font-black text-[#1A0B33]">
                  <ShieldCheck
                    className="h-5 w-5 text-[#7C3AED]"
                    aria-hidden="true"
                  />
                  <span>{copy.testimonialsNote.title}</span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed font-semibold text-[#7A6A96]">
                  {copy.testimonialsNote.body}
                </p>
              </div>
              <Link
                href="/contact?type=general"
                className="neo-btn-blue inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold"
              >
                <span>{tImpact("shareFeedbackCta")}</span>
                <ArrowRight
                  className="h-3.5 w-3.5 rtl:rotate-180"
                  aria-hidden="true"
                />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 8. CTA */}
      <FinalCtaSection />
    </>
  );
}
