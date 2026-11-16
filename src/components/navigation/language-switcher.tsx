"use client";

import { useLocale, useTranslations } from "next-intl";
import { Globe } from "lucide-react";
import { usePathname, Link } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import type { SupportedLocale } from "@/types";

type LanguageSwitcherProps = {
  variant?: "light" | "dark";
  className?: string;
};

export function LanguageSwitcher({
  variant = "light",
  className,
}: LanguageSwitcherProps) {
  const locale = useLocale() as SupportedLocale;
  const t = useTranslations("nav");
  const pathname = usePathname();

  const targetLocale: SupportedLocale = locale === "ar" ? "en" : "ar";
  const label = locale === "ar" ? t("switchToEn") : t("switchToAr");

  return (
    <Link
      href={pathname}
      locale={targetLocale}
      aria-label={t("languageLabel")}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition-all",
        variant === "dark"
          ? "border border-slate-700 bg-slate-900 text-white hover:border-[#7C3AED] hover:bg-[#7C3AED]"
          : "border-2 border-[#1A0B33] bg-white text-[#1A0B33] hover:-translate-y-0.5 hover:bg-[#1A0B33] hover:text-white",
        className
      )}
    >
      <Globe className="h-3.5 w-3.5 text-[#7C3AED] group-hover:text-current" aria-hidden="true" />
      <span>{label}</span>
    </Link>
  );
}
