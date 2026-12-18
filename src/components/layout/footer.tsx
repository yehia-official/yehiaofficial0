import { useLocale, useTranslations } from "next-intl";
import { Mail, ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/routing";
import { LanguageSwitcher } from "@/components/navigation/language-switcher";
import { siteConfig } from "@/content/profile/site-config";
import type { SupportedLocale } from "@/types";

export function Footer() {
  const locale = useLocale() as SupportedLocale;
  const tNav = useTranslations("nav");
  const tFooter = useTranslations("footer");
  const currentYear = new Date().getFullYear();

  const configuredSocials = siteConfig.socialLinks.filter((s) => Boolean(s.url));

  return (
    <footer className="border-t-2 border-[#1A0B33] bg-white text-[#1A0B33]">
      <div className="mx-auto max-w-7xl px-4 pt-16 pb-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Identity */}
          <div className="lg:col-span-5">
            <Link
              href="/"
              dir="ltr"
              className="inline-flex items-center gap-2.5 text-left"
            >
              <span className="grid h-10 w-10 -rotate-6 place-items-center rounded-[12px] border-2 border-[#1A0B33] bg-[#7C3AED] text-base font-black text-white shadow-[2px_2px_0_#1A0B33]">
                YH.
              </span>
              <span className="leading-none">
                <span className="block text-[17px] font-black tracking-tight text-[#1A0B33]">
                  YEHIA MOHAMMED
                </span>
                <small className="mt-1 block text-[10px] font-extrabold tracking-[0.18em] text-[#7C3AED] uppercase">
                  AI IN EDUCATION
                </small>
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-relaxed font-semibold text-[#7A6A96]">
              {tFooter("mission")}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <LanguageSwitcher variant="light" />
              {configuredSocials.map((social) => (
                <a
                  key={social.id}
                  href={social.url!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl border-2 border-[#1A0B33] px-3 py-2 text-xs font-extrabold text-[#1A0B33] transition-colors hover:bg-[#7C3AED] hover:border-[#7C3AED] hover:text-white"
                >
                  <span>{social.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          {/* Platform Links */}
          <div className="lg:col-span-2">
            <h2 className="text-sm font-black text-[#1A0B33]">
              {tFooter("navigationHeading")}
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm font-bold text-[#7A6A96]">
              <li>
                <Link href="/" className="transition-colors hover:text-[#7C3AED]">
                  {tNav("home")}
                </Link>
              </li>
              <li>
                <Link
                  href="/training"
                  className="transition-colors hover:text-[#7C3AED]"
                >
                  {tNav("training")}
                </Link>
              </li>
              <li>
                <Link
                  href="/resources"
                  className="transition-colors hover:text-[#7C3AED]"
                >
                  {tNav("resources")}
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="transition-colors hover:text-[#7C3AED]"
                >
                  {tNav("about")}
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="transition-colors hover:text-[#7C3AED]"
                >
                  {tFooter("privacy")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Audience Pathways */}
          <div className="lg:col-span-2">
            <h2 className="text-sm font-black text-[#1A0B33]">
              {tFooter("audiencesHeading")}
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm font-bold text-[#7A6A96]">
              <li>
                <Link
                  href="/students"
                  className="transition-colors hover:text-[#7C3AED]"
                >
                  {tNav("students")}
                </Link>
              </li>
              <li>
                <Link
                  href="/educators"
                  className="transition-colors hover:text-[#7C3AED]"
                >
                  {tNav("educators")}
                </Link>
              </li>
              <li>
                <Link
                  href="/institutions"
                  className="transition-colors hover:text-[#7C3AED]"
                >
                  {tNav("institutions")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Direct Collaboration */}
          <div className="lg:col-span-3">
            <h2 className="text-sm font-black text-[#1A0B33]">
              {tFooter("connectHeading")}
            </h2>
            <div className="mt-4 space-y-3">
              {siteConfig.contact.publicEmail && (
                <a
                  href={`mailto:${siteConfig.contact.publicEmail}`}
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#1A0B33] hover:text-[#7C3AED]"
                >
                  <Mail className="h-4 w-4 text-[#7C3AED]" aria-hidden="true" />
                  <span dir="ltr">{siteConfig.contact.publicEmail}</span>
                </a>
              )}

              <p className="text-xs leading-relaxed font-semibold text-[#7A6A96]">
                {siteConfig.roleTitle[locale]} — {siteConfig.personName[locale]}
              </p>

              <Link
                href="/contact"
                className="neo-btn-blue inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold"
              >
                <span>{tNav("cta")}</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 rtl:-scale-x-100"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[#E7DFF4] pt-6 text-xs font-bold text-[#7A6A96] sm:flex-row sm:items-center">
          <p>{tFooter("rights", { year: currentYear })}</p>
          <p>{tFooter("builtNote")}</p>
        </div>
      </div>
    </footer>
  );
}
