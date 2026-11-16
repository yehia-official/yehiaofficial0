import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { TrainingCatalog } from "@/components/training/training-catalog";
import { FinalCtaSection } from "@/components/home/final-cta-section";
import { getTrainingPrograms } from "@/content/training/programs";
import { buildLocalizedMetadata } from "@/lib/seo/metadata";
import type { SupportedLocale } from "@/types";

type TrainingListPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: TrainingListPageProps): Promise<Metadata> {
  const { locale } = await params;
  const typedLocale = locale as SupportedLocale;
  const t = await getTranslations({
    locale: typedLocale,
    namespace: "metadata",
  });

  return buildLocalizedMetadata({
    locale: typedLocale,
    pathname: "/training",
    title: t("trainingTitle"),
    description: t("trainingDescription"),
  });
}

export default async function TrainingListPage({
  params,
}: TrainingListPageProps) {
  const { locale } = await params;
  const typedLocale = locale as SupportedLocale;
  setRequestLocale(typedLocale);

  const t = await getTranslations("training");
  const programs = getTrainingPrograms(typedLocale);

  return (
    <>
      <section className="bg-grid-paper border-b-2 border-[#1A0B33] py-16 sm:py-22">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <span className="eyebrow-tag">WORKSHOPS & TRAINING</span>
          <h1 className="mt-4 text-4xl leading-[1.35] font-black tracking-tight text-[#1A0B33] sm:text-5xl">
            {t("homeTitle")}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed font-semibold text-[#5A4B7C] sm:text-lg">
            {t("homeDescription")}
          </p>
          <p className="mx-auto mt-6 inline-block rounded-full border-2 border-[#1A0B33] bg-white px-5 py-2 text-xs font-extrabold text-[#1A0B33]">
            {t("conceptNotice")}
          </p>
        </div>
      </section>

      <section className="bg-[#F7F3FC] py-16 sm:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <TrainingCatalog programs={programs} />
        </div>
      </section>

      <FinalCtaSection />
    </>
  );
}
