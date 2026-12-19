import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, Clock, Calendar } from "lucide-react";
import { Link } from "@/i18n/routing";
import { PosterCover } from "@/components/ui/poster-cover";
import { TiltCard } from "@/components/ui/motion-primitives";
import type { Resource, SupportedLocale } from "@/types";

type ResourceCardProps = {
  resource: Resource;
};

export function ResourceCard({ resource }: ResourceCardProps) {
  const locale = useLocale() as SupportedLocale;
  const t = useTranslations("resources");

  const formattedDate = resource.publishedAt
    ? new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }).format(new Date(resource.publishedAt))
    : null;

  return (
    <TiltCard maxTilt={1} className="h-full rounded-2xl">
      <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E8E1EC] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#B8A4D2] hover:shadow-[0_18px_36px_-30px_rgba(26,11,51,0.38)]">
        <Link
          href={`/resources/${resource.slug}`}
          className="block overflow-hidden border-b border-[#E7DFF4]"
        >
          <PosterCover slug={resource.slug} badgeText={resource.category} />
        </Link>

        <div className="flex flex-1 flex-col p-6">
          <div className="flex flex-wrap items-center gap-3.5 text-xs font-bold text-[#7A6A96]">
            {resource.readingTime && (
              <span className="inline-flex items-center gap-1">
                <Clock
                  className="h-3.5 w-3.5 text-[#7C3AED]"
                  aria-hidden="true"
                />
                <span>
                  {t("readingTime", { minutes: resource.readingTime })}
                </span>
              </span>
            )}
            {formattedDate && (
              <span className="inline-flex items-center gap-1">
                <Calendar
                  className="h-3.5 w-3.5 text-[#7C3AED]"
                  aria-hidden="true"
                />
                <span>{formattedDate}</span>
              </span>
            )}
          </div>

          <h3 className="mt-3 text-[19px] leading-snug font-black text-[#1A0B33] transition-colors group-hover:text-[#7C3AED]">
            <Link href={`/resources/${resource.slug}`}>{resource.title}</Link>
          </h3>

          <p className="mt-2.5 text-sm leading-relaxed font-medium text-[#7A6A96]">
            {resource.excerpt}
          </p>

          <div className="mt-auto pt-5">
            <div className="flex items-center justify-between border-t border-dashed border-[#E7DFF4] pt-4">
              <span className="rounded-lg bg-violet-50 px-2.5 py-1 text-[11px] font-extrabold text-[#7C3AED]">
                {resource.category}
              </span>
              <Link
                href={`/resources/${resource.slug}`}
                className="inline-flex items-center gap-1 text-sm font-extrabold text-[#1A0B33] transition-colors group-hover:text-[#7C3AED]"
              >
                <span>{t("readArticle")}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </div>
      </article>
    </TiltCard>
  );
}
