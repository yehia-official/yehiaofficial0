import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft, Calendar, CheckCircle2, Clock } from "lucide-react";
import { Link, routing } from "@/i18n/routing";
import { PosterCover } from "@/components/ui/poster-cover";
import { ResourceCard } from "@/components/resources/resource-card";
import {
  CopyPromptBox,
  ShareArticleButton,
} from "@/components/resources/article-interactions";
import { FinalCtaSection } from "@/components/home/final-cta-section";
import {
  getAllResourceSlugs,
  getRelatedResources,
  getResourceBySlug,
} from "@/content/resources/articles";
import {
  buildArticleJsonLd,
  buildLocalizedMetadata,
} from "@/lib/seo/metadata";
import type { SupportedLocale } from "@/types";

type ResourceDetailPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export function generateStaticParams() {
  const slugs = getAllResourceSlugs();
  return routing.locales.flatMap((locale) =>
    slugs.map((slug) => ({ locale, slug }))
  );
}

export async function generateMetadata({
  params,
}: ResourceDetailPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const typedLocale = locale as SupportedLocale;
  const resource = getResourceBySlug(typedLocale, slug);

  if (!resource) {
    return {};
  }

  return buildLocalizedMetadata({
    locale: typedLocale,
    pathname: `/resources/${resource.slug}`,
    title: `${resource.title} | Yehia Mohammed`,
    description: resource.excerpt,
    ogType: "article",
    publishedTime: resource.publishedAt,
  });
}

export default async function ResourceDetailPage({
  params,
}: ResourceDetailPageProps) {
  const { locale, slug } = await params;
  const typedLocale = locale as SupportedLocale;
  setRequestLocale(typedLocale);

  const resource = getResourceBySlug(typedLocale, slug);
  if (!resource) {
    notFound();
  }

  const t = await getTranslations("resources");
  const related = getRelatedResources(typedLocale, resource.slug, 3);
  const articleJsonLd = buildArticleJsonLd(resource);

  const formattedDate = resource.publishedAt
    ? new Intl.DateTimeFormat(typedLocale === "ar" ? "ar-EG" : "en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }).format(new Date(resource.publishedAt))
    : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      <article className="bg-white">
        <header className="bg-grid-paper border-b-2 border-[#1A0B33] py-14 sm:py-18">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <Link
              href="/resources"
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#1A0B33] bg-white px-4 py-1.5 text-xs font-extrabold text-[#1A0B33] transition-colors hover:bg-[#1A0B33] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
              <span>{t("backToResources")}</span>
            </Link>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <span className="rounded-full bg-[#7C3AED] px-3.5 py-1 text-xs font-extrabold text-white">
                {resource.category}
              </span>
              <span className="rounded-full border-2 border-[#1A0B33] bg-white px-3.5 py-1 text-xs font-extrabold text-[#1A0B33]">
                {t("editorialBadge")}
              </span>
            </div>

            <h1 className="mt-5 text-3xl leading-[1.35] font-black tracking-tight text-[#1A0B33] sm:text-4xl lg:text-[2.65rem]">
              {resource.title}
            </h1>

            <p className="mt-4 text-base leading-relaxed font-semibold text-[#5A4B7C] sm:text-lg">
              {resource.excerpt}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-dashed border-slate-300 pt-5">
              <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-[#5A4B7C]">
                {resource.readingTime && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-[#7C3AED]" aria-hidden="true" />
                    <span>
                      {t("readingTime", { minutes: resource.readingTime })}
                    </span>
                  </span>
                )}
                {formattedDate && (
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar
                      className="h-4 w-4 text-[#7C3AED]"
                      aria-hidden="true"
                    />
                    <span>{formattedDate}</span>
                  </span>
                )}
              </div>

              <ShareArticleButton title={resource.title} />
            </div>
          </div>
        </header>

        {/* Article Body */}
        <div className="prose-reading mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="group mb-10 overflow-hidden rounded-[26px] border-[3px] border-[#1A0B33] shadow-[8px_8px_0_#1A0B33]">
            <PosterCover slug={resource.slug} badgeText={resource.category} />
          </div>

          {/* Key Takeaways Box */}
          <div className="neo-card mb-12 p-7">
            <h2 className="text-sm font-black tracking-wider text-[#7C3AED] uppercase">
              {t("keyTakeaways")}
            </h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed font-bold text-[#1A0B33]">
              {resource.keyTakeaways.map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#7C3AED]"
                    aria-hidden="true"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-base leading-8 font-medium text-[#2E2150] sm:text-lg sm:leading-9">
            {resource.content}
          </p>

          {/* Sections */}
          <div className="mt-10 space-y-10">
            {resource.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="text-xl font-black tracking-tight text-[#1A0B33] sm:text-2xl">
                  {section.heading}
                </h2>
                <div className="mt-4 space-y-4 text-base leading-8 font-medium text-[#463A6B]">
                  {section.paragraphs.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>

                {section.bullets && (
                  <ul className="mt-4 list-disc space-y-2.5 ps-5 text-base leading-8 font-medium text-[#463A6B]">
                    {section.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                )}

                {section.promptExample && (
                  <CopyPromptBox
                    label={section.promptExample.label}
                    prompt={section.promptExample.prompt}
                  />
                )}

                {section.callout && (
                  <div className="mt-6 rounded-2xl border-2 border-[#1A0B33] bg-violet-50/70 p-5 shadow-[4px_4px_0_#1A0B33]">
                    <p className="text-sm font-black text-[#1A0B33]">
                      {section.callout.title}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed font-semibold text-slate-700">
                      {section.callout.body}
                    </p>
                  </div>
                )}
              </section>
            ))}
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="bg-grid-paper-soft border-t border-[#E7DFF4] py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-black tracking-tight text-[#1A0B33]">
              {t("relatedResources")}
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {related.map((item) => (
                <ResourceCard key={item.slug} resource={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      <FinalCtaSection />
    </>
  );
}
