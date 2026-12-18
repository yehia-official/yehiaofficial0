import type { MetadataRoute } from "next";
import { locales } from "@/i18n/routing";
import { getAllTrainingSlugs } from "@/content/training/programs";
import { getAllResourceSlugs } from "@/content/resources/articles";
import { getSiteUrl } from "@/lib/utils";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();
  const staticPaths = [
    "",
    "/students",
    "/educators",
    "/institutions",
    "/training",
    "/resources",
    "/about",
    "/contact",
    "/privacy",
  ];

  const trainingPaths = getAllTrainingSlugs().map(
    (slug) => `/training/${slug}`
  );
  const resourcePaths = getAllResourceSlugs().map(
    (slug) => `/resources/${slug}`
  );

  const allPaths = [...staticPaths, ...trainingPaths, ...resourcePaths];

  return locales.flatMap((locale) =>
    allPaths.map((path) => ({
      url: `${baseUrl}/${locale}${path}`,
      lastModified: new Date(),
      changeFrequency: path === "" ? "weekly" : "monthly",
      priority: path === "" ? 1 : path.split("/").length === 2 ? 0.85 : 0.7,
      alternates: {
        languages: {
          ar: `${baseUrl}/ar${path}`,
          en: `${baseUrl}/en${path}`,
        },
      },
    }))
  );
}
