import type { Metadata } from "next";
import type { Resource, SupportedLocale, TrainingProgram } from "@/types";
import { getSiteUrl } from "@/lib/utils";
import { siteConfig } from "@/content/profile/site-config";
import type { SocialLinkItem } from "@/types";

type BuildPageMetadataParams = {
  locale: SupportedLocale;
  pathname: string; // e.g., "" or "/students" or "/training/practical-prompt-engineering"
  title: string;
  description: string;
  ogType?: "website" | "article";
  publishedTime?: string;
  image?: string;
  keywords?: string[];
};

export function buildLocalizedMetadata({
  locale,
  pathname,
  title,
  description,
  ogType = "website",
  publishedTime,
  image,
  keywords,
}: BuildPageMetadataParams): Metadata {
  const baseUrl = getSiteUrl();
  const normalizedPath = pathname === "/" ? "" : pathname;
  const canonicalUrl = `${baseUrl}/${locale}${normalizedPath}`;
  const arUrl = `${baseUrl}/ar${normalizedPath}`;
  const enUrl = `${baseUrl}/en${normalizedPath}`;

  const defaultOgImage = `${baseUrl}/images/og-image-${locale}.png`;
  const resolvedOgImage = image
    ? image.startsWith("http")
      ? image
      : `${baseUrl}${image.startsWith("/") ? "" : "/"}${image}`
    : defaultOgImage;

  const defaultKeywords =
    locale === "ar"
      ? [
          "يحيى محمد",
          "مدرب ذكاء اصطناعي",
          "الذكاء الاصطناعي في التعليم",
          "ورش عمل ذكاء اصطناعي",
          "هندسة الأوامر",
          "Prompt Engineering",
          "أدوات الذكاء الاصطناعي للطلاب",
          "تدريب المعلمين على الذكاء الاصطناعي",
          "الذكاء الاصطناعي التوليدي",
          "محاضرات ذكاء اصطناعي",
          "تطبيقات الذكاء الاصطناعي في الجامعات",
          "EdTech Egypt",
        ]
      : [
          "Yehia Mohammed",
          "AI in Education",
          "Generative AI Trainer",
          "Prompt Engineering",
          "AI for Students",
          "AI for Educators",
          "AI Workshops",
          "EdTech Trainer",
          "Practical GenAI",
          "Responsible AI in Education",
          "Academic AI Literacy",
        ];

  return {
    title,
    description,
    keywords: keywords || defaultKeywords,
    authors: [
      {
        name: siteConfig.personName[locale],
        url: `${baseUrl}/${locale}/about`,
      },
    ],
    creator: siteConfig.personName[locale],
    publisher: siteConfig.personName[locale],
    category:
      locale === "ar"
        ? "التعليم والذكاء الاصطناعي"
        : "Education & Artificial Intelligence",
    metadataBase: new URL(baseUrl),
    alternates: {
      canonical: canonicalUrl,
      languages: {
        ar: arUrl,
        en: enUrl,
        "x-default": arUrl,
      },
    },
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/icon.svg", type: "image/svg+xml" },
        { url: "/icon.png", sizes: "180x180", type: "image/png" },
      ],
      apple: [
        { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
      ],
    },
    manifest: "/site.webmanifest",
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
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
      images: [
        {
          url: resolvedOgImage,
          width: 1200,
          height: 630,
          alt: title,
          type: "image/png",
        },
      ],
      ...(publishedTime ? { publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [resolvedOgImage],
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
    image: `${baseUrl}/images/profile/yehia-hero.jpg`,
    sameAs: (siteConfig.socialLinks as SocialLinkItem[])
      .filter((link) => link.status === "verified" && typeof link.url === "string")
      .map((link) => link.url)
      .filter((url): url is string => Boolean(url)),
    knowsAbout: [
      "Artificial Intelligence in Education",
      "Generative AI Workshops",
      "Prompt Engineering",
      "AI Productivity Workflows",
      "Frontend Development",
      "GenAI Product Building",
      "Responsible Academic AI",
    ],
  };
}

export function buildWebSiteJsonLd(locale: SupportedLocale) {
  const baseUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.personName[locale],
    alternateName:
      locale === "ar"
        ? "يحيى محمد — منصة التدريب والذكاء الاصطناعي في التعليم"
        : "Yehia Mohammed — AI in Education Platform",
    url: `${baseUrl}/${locale}`,
    inLanguage: [locale, locale === "ar" ? "en" : "ar"],
    description: siteConfig.tagline[locale],
    publisher: {
      "@type": "Person",
      name: siteConfig.personName[locale],
      url: `${baseUrl}/${locale}`,
    },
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
