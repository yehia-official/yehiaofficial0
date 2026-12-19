import { useTranslations } from "next-intl";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Link } from "@/i18n/routing";
import { PosterCover } from "@/components/ui/poster-cover";
import { TiltCard } from "@/components/ui/motion-primitives";
import type { TrainingProgram } from "@/types";

type ProgramCardProps = {
  program: TrainingProgram;
};

export function ProgramCard({ program }: ProgramCardProps) {
  const t = useTranslations("training");

  return (
    <TiltCard maxTilt={1} className="h-full rounded-2xl">
      <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E8E1EC] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#B8A4D2] hover:shadow-[0_18px_36px_-30px_rgba(26,11,51,0.38)]">
        <Link
          href={`/training/${program.slug}`}
          className="block overflow-hidden border-b border-[#E7DFF4]"
        >
          <PosterCover slug={program.slug} badgeText={program.level} />
        </Link>

        <div className="flex flex-1 flex-col p-6">
          <h3 className="text-[19px] leading-snug font-black text-[#1A0B33] transition-colors group-hover:text-[#7C3AED]">
            <Link href={`/training/${program.slug}`}>{program.title}</Link>
          </h3>

          <p className="mt-2.5 text-sm leading-relaxed font-medium text-[#7A6A96]">
            {program.description}
          </p>

          {/* Target Audience Pills */}
          <div className="mt-4 flex flex-wrap gap-1.5">
            {program.audience.map((aud) => (
              <span
                key={aud}
                className="rounded-full border border-[#E7DFF4] bg-[#F7F3FC] px-3 py-1 text-xs font-bold text-[#1A0B33]"
              >
                {aud}
              </span>
            ))}
          </div>

          {/* Key Outcomes Preview */}
          <ul className="mt-4 space-y-2 text-xs leading-relaxed font-semibold text-slate-600">
            {program.learningOutcomes.slice(0, 2).map((outcome) => (
              <li key={outcome} className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7C3AED]"
                  aria-hidden="true"
                />
                <span className="line-clamp-2">{outcome}</span>
              </li>
            ))}
          </ul>

          {/* Dashed Footer */}
          <div className="mt-auto pt-5">
            <div className="flex items-center justify-between gap-2 border-t border-dashed border-[#E7DFF4] pt-4">
              <span className="rounded-lg bg-violet-50 px-2.5 py-1 text-[11px] font-extrabold text-[#7C3AED]">
                {t("conceptBadge")}
              </span>

              <Link
                href={`/training/${program.slug}`}
                className="inline-flex items-center gap-1 text-sm font-extrabold text-[#1A0B33] transition-colors group-hover:text-[#7C3AED]"
              >
                <span>{t("viewDetails")}</span>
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
