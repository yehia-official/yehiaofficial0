import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  MapPin,
  Users,
} from "lucide-react";
import { Link, routing } from "@/i18n/routing";
import { PosterCover } from "@/components/ui/poster-cover";
import { ProgramCard } from "@/components/training/program-card";
import {
  getAllTrainingSlugs,
  getRelatedTrainingPrograms,
  getTrainingProgramBySlug,
} from "@/content/training/programs";
import {
  buildLocalizedMetadata,
  buildTrainingConceptJsonLd,
} from "@/lib/seo/metadata";
import type { SupportedLocale } from "@/types";

type TrainingDetailPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export function generateStaticParams() {
  const slugs = getAllTrainingSlugs();
  return routing.locales.flatMap((locale) =>
    slugs.map((slug) => ({ locale, slug }))
  );
}

export async function generateMetadata({
  params,
}: TrainingDetailPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const typedLocale = locale as SupportedLocale;
  const program = getTrainingProgramBySlug(typedLocale, slug);

  if (!program) {
    return {};
  }

  return buildLocalizedMetadata({
    locale: typedLocale,
    pathname: `/training/${program.slug}`,
    title: `${program.title} | Yehia Mohammed`,
    description: program.description,
  });
}

export default async function TrainingDetailPage({
  params,
}: TrainingDetailPageProps) {
  const { locale, slug } = await params;
  const typedLocale = locale as SupportedLocale;
  setRequestLocale(typedLocale);

  const program = getTrainingProgramBySlug(typedLocale, slug);
  if (!program) {
    notFound();
  }

  const t = await getTranslations("training");
  const related = getRelatedTrainingPrograms(typedLocale, program.slug, 3);
  const jsonLd = buildTrainingConceptJsonLd(program);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Studio Grid Header */}
      <section className="bg-grid-paper border-b-2 border-[#1A0B33] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/training"
            className="inline-flex items-center gap-2 rounded-full border-2 border-[#1A0B33] bg-white px-4 py-1.5 text-xs font-extrabold text-[#1A0B33] transition-colors hover:bg-[#1A0B33] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            <span>{t("backToPrograms")}</span>
          </Link>

          <div className="mt-8 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              {program.isConceptProposal && (
                <span className="eyebrow-tag">{t("conceptBadge")}</span>
              )}

              <h1 className="mt-3 text-3xl leading-[1.35] font-black tracking-tight text-[#1A0B33] sm:text-5xl">
                {program.title}
              </h1>
              <p className="mt-5 text-base leading-[1.95] font-semibold text-[#5A4B7C] sm:text-lg">
                {program.longDescription}
              </p>

              <div className="mt-8 flex flex-wrap gap-3.5">
                <Link
                  href={`/contact?type=training&program=${encodeURIComponent(program.slug)}`}
                  className="neo-btn-blue inline-flex items-center justify-center gap-2 rounded-2xl px-7 py-4 text-sm font-extrabold"
                >
                  <span>{t("inquireCta")}</span>
                  <ArrowRight
                    className="h-4 w-4 rtl:rotate-180"
                    aria-hidden="true"
                  />
                </Link>
                <Link
                  href="/institutions#inquiry"
                  className="neo-btn-ghost inline-flex items-center justify-center gap-2 rounded-2xl px-7 py-4 text-sm font-extrabold"
                >
                  <span>{t("institutionalCta")}</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="group overflow-hidden rounded-[26px] border-[3px] border-[#1A0B33] shadow-[8px_8px_0_#1A0B33]">
                <PosterCover slug={program.slug} badgeText={program.level} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Specs & Curriculum Details */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="neo-card p-6">
              <div className="flex items-center gap-2 text-xs font-black text-[#7C3AED] uppercase">
                <Users className="h-4 w-4" aria-hidden="true" />
                <span>{t("audienceLabel")}</span>
              </div>
              <p className="mt-2 text-sm font-extrabold text-[#1A0B33]">
                {program.audience.join(" · ")}
              </p>
            </div>

            <div className="neo-card p-6">
              <div className="flex items-center gap-2 text-xs font-black text-[#7C3AED] uppercase">
                <Clock className="h-4 w-4" aria-hidden="true" />
                <span>{t("durationLabel")}</span>
              </div>
              <p className="mt-2 text-sm font-extrabold text-[#1A0B33]">
                {program.level} — {program.duration}
              </p>
            </div>

            <div className="neo-card p-6">
              <div className="flex items-center gap-2 text-xs font-black text-[#7C3AED] uppercase">
                <MapPin className="h-4 w-4" aria-hidden="true" />
                <span>{t("deliveryLabel")}</span>
              </div>
              <p className="mt-2 text-sm font-extrabold text-[#1A0B33]">
                {program.deliveryFormat}
              </p>
            </div>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Learning Outcomes */}
            <div className="lg:col-span-7">
              <h2 className="text-2xl font-black tracking-tight text-[#1A0B33]">
                {t("outcomesTitle")}
              </h2>
              <ul className="mt-6 space-y-4">
                {program.learningOutcomes.map((outcome) => (
                  <li
                    key={outcome}
                    className="flex items-start gap-3 rounded-[20px] border-2 border-[#E7DFF4] bg-[#F7F3FC] p-5 text-sm leading-relaxed font-bold text-[#1A0B33]"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#7C3AED]"
                      aria-hidden="true"
                    />
                    <span>{outcome}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Modules & Ideal For */}
            <div className="space-y-6 lg:col-span-5">
              <div className="neo-card p-7">
                <h2 className="text-xl font-black tracking-tight text-[#1A0B33]">
                  {t("topicsTitle")}
                </h2>
                <ol className="mt-5 space-y-3.5 text-sm font-bold text-[#463A6B]">
                  {program.topics.map((topic, index) => (
                    <li key={topic} className="flex items-start gap-3">
                      <span
                        dir="ltr"
                        className="text-sm font-black text-[#7C3AED]"
                      >
                        0{index + 1}
                      </span>
                      <span>{topic}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="rounded-[22px] border-2 border-[#1A0B33] bg-[#1A0B33] p-7 text-white">
                <h3 className="text-base font-black text-[#C4B5FD]">
                  {t("idealForTitle")}
                </h3>
                <ul className="mt-3 space-y-2.5 text-sm font-medium text-slate-200">
                  {program.idealFor.map((item) => (
                    <li key={item}>✦ {item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="bg-grid-paper-soft border-t border-[#E7DFF4] py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-black tracking-tight text-[#1A0B33]">
              {t("relatedPrograms")}
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {related.map((item) => (
                <ProgramCard key={item.slug} program={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
