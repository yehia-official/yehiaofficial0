import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { buildLocalizedMetadata } from "@/lib/seo/metadata";
import type { SupportedLocale } from "@/types";

type PrivacyPageProps = {
  params: Promise<{ locale: string }>;
};

type PrivacySection = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
};

export async function generateMetadata({
  params,
}: PrivacyPageProps): Promise<Metadata> {
  const { locale } = await params;
  const typedLocale = locale as SupportedLocale;
  const t = await getTranslations({ locale: typedLocale, namespace: "metadata" });

  return buildLocalizedMetadata({
    locale: typedLocale,
    pathname: "/privacy",
    title: t("privacyTitle"),
    description: t("privacyDescription"),
  });
}

export default async function PrivacyPage({ params }: PrivacyPageProps) {
  const { locale } = await params;
  const typedLocale = locale as SupportedLocale;
  setRequestLocale(typedLocale);

  const t = await getTranslations("privacyPage");
  const sections = t.raw("sections") as PrivacySection[];

  return (
    <article className="bg-grid-paper-soft min-h-[70vh] py-16 sm:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <header className="border-b-2 border-[#1A0B33] pb-8">
          <span className="eyebrow-tag">{t("updated")}</span>
          <h1 className="mt-4 text-4xl font-black tracking-tight text-[#1A0B33] sm:text-5xl">
            {t("title")}
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-[1.9] font-semibold text-[#5A4B7C] sm:text-lg">
            {t("intro")}
          </p>
        </header>

        <div className="mt-10 space-y-9">
          {sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-xl font-black tracking-tight text-[#1A0B33]">
                {section.heading}
              </h2>
              {section.paragraphs?.map((paragraph) => (
                <p
                  key={paragraph}
                  className="mt-3 text-sm leading-[2] text-[#5A4B7C] sm:text-base"
                >
                  {paragraph}
                </p>
              ))}
              {section.bullets && (
                <ul className="mt-3 list-disc space-y-2 ps-6 text-sm leading-[1.9] text-[#5A4B7C] sm:text-base">
                  {section.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <section className="mt-12 rounded-[24px] border-2 border-[#1A0B33] bg-white p-6 shadow-[5px_5px_0_#7C3AED] sm:p-8">
          <h2 className="text-lg font-black text-[#1A0B33]">
            {t("contactTitle")}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#5A4B7C]">
            {t("contactBody")}
          </p>
        </section>
      </div>
    </article>
  );
}
