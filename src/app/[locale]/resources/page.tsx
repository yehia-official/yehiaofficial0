import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ResourcesExplorer } from "@/components/resources/resources-explorer";
import { FinalCtaSection } from "@/components/home/final-cta-section";
import { getResources } from "@/content/resources/articles";
import { buildLocalizedMetadata } from "@/lib/seo/metadata";
import type { ResourceCategoryKey, SupportedLocale } from "@/types";

type ResourcesPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string }>;
};

const VALID_CATEGORIES: ResourceCategoryKey[] = [
  "ai-tools",
  "prompt-engineering",
  "ai-for-students",
  "ai-for-educators",
  "ai-productivity",
  "tutorials-guides",
];

export async function generateMetadata({
  params,
}: ResourcesPageProps): Promise<Metadata> {
  const { locale } = await params;
  const typedLocale = locale as SupportedLocale;
  const t = await getTranslations({
    locale: typedLocale,
    namespace: "metadata",
  });

  return buildLocalizedMetadata({
    locale: typedLocale,
    pathname: "/resources",
    title: t("resourcesTitle"),
    description: t("resourcesDescription"),
  });
}

export default async function ResourcesPage({
  params,
  searchParams,
}: ResourcesPageProps) {
  const { locale } = await params;
  const { category } = await searchParams;
  const typedLocale = locale as SupportedLocale;
  setRequestLocale(typedLocale);

  const t = await getTranslations("resources");
  const resources = getResources(typedLocale);

  const initialCategory: ResourceCategoryKey | "all" =
    category && (VALID_CATEGORIES as string[]).includes(category)
      ? (category as ResourceCategoryKey)
      : "all";

  return (
    <>
      <section className="bg-grid-paper border-b-2 border-[#1A0B33] py-16 sm:py-22">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <span className="eyebrow-tag">FREE LIBRARY</span>
          <h1 className="mt-4 text-4xl leading-[1.35] font-black tracking-tight text-[#1A0B33] sm:text-5xl">
            {t("homeTitle")}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed font-semibold text-[#5A4B7C] sm:text-lg">
            {t("homeDescription")}
          </p>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ResourcesExplorer
            key={initialCategory}
            resources={resources}
            initialCategory={initialCategory}
          />
        </div>
      </section>

      <FinalCtaSection />
    </>
  );
}
