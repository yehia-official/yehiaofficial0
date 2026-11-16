import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import { Link } from "@/i18n/routing";

export default function LocalizedNotFound() {
  const t = useTranslations("common");

  return (
    <section className="flex min-h-[65vh] items-center justify-center bg-[#F7F3FC] px-4 py-24">
      <div className="max-w-md text-center">
        <p className="font-mono text-sm font-semibold text-[#7C3AED]">404</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#221245]">
          {t("notFoundTitle")}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#7A6A96]">
          {t("notFoundDescription")}
        </p>
        <Link
          href="/"
          className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#221245] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          <span>{t("backHome")}</span>
        </Link>
      </div>
    </section>
  );
}
