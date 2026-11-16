import type { Metadata } from "next";
import type { Resource, SupportedLocale, TrainingProgram } from "@/types";
import { getSiteUrl } from "@/lib/utils";
import { siteConfig } from "@/content/profile/site-config";

type BuildPageMetadataParams = {
  locale: SupportedLocale;
  pathname: string; // e.g., "" or "/students" or "/training/practical-prompt-engineering"
  title: string;
  description: string;
  ogType?: "website" | "article";
  publishedTime?: string;
};

export function buildLocalizedMetadata({
  locale,
  pathname,
  title,
  description,
  ogType = "website",
  publishedTime,
}: BuildPageMetadataParams): Metadata {
  const baseUrl = getSiteUrl();
  const normalizedPath = pathname === "/" ? "" : pathname;
  const canonicalUrl = `${baseUrl}/${locale}${normalizedPath}`;
  const arUrl = `${baseUrl}/ar${normalizedPath}`;
  const enUrl = `${baseUrl}/en${normalizedPath}`;

  return {
    title,
    description,
    metadataBase: new URL(baseUrl),
    alternates: {
      canonical: canonicalUrl,
      languages: {
        ar: arUrl,
        en: enUrl,
        "x-default": arUrl,
      },
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: siteConfig.personName[locale],
      locale: locale === "ar" ? "ar_EG" : "en_US",
      alternateLocale: locale === "ar" ? ["en_US"] : ["ar_EG"],
      type: ogType,
      ...(publishedTime ? { publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export function buildPersonJsonLd(locale: SupportedLocale) {
  const baseUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: siteConfig.personName[locale],
    alternateName: locale === "ar" ? "Yehia Mohammed" : "يحيى محمد",
    jobTitle: siteConfig.roleTitle[locale],
    description: siteConfig.supportingMessage[locale],
    url: `${baseUrl}/${locale}`,
    knowsAbout: [
      "Artificial Intelligence in Education",
      "Generative AI Workshops",
      "Prompt Engineering",
      "AI Productivity Workflows",
      "Frontend Development",
      "GenAI Product Building",
    ],
  };
}

export function buildArticleJsonLd(resource: Resource) {
  const baseUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: resource.title,
    description: resource.excerpt,
    datePublished: resource.publishedAt,
    inLanguage: resource.locale,
    author: {
      "@type": "Person",
      name: siteConfig.personName[resource.locale],
      url: `${baseUrl}/${resource.locale}/about`,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${baseUrl}/${resource.locale}/resources/${resource.slug}`,
    },
  };
}

export function buildTrainingConceptJsonLd(program: TrainingProgram) {
  const baseUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: program.title,
    description: program.description,
    educationalLevel: program.level,
    inLanguage: program.locale,
    learningResourceType: "Workshop Concept",
    author: {
      "@type": "Person",
      name: siteConfig.personName[program.locale],
      url: `${baseUrl}/${program.locale}/about`,
    },
    url: `${baseUrl}/${program.locale}/training/${program.slug}`,
  };
}
