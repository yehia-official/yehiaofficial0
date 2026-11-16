"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useReducedMotion,
} from "framer-motion";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { Link, usePathname } from "@/i18n/routing";
import { LanguageSwitcher } from "./language-switcher";
import { cn } from "@/lib/utils";

export function Navbar() {
  const locale = useLocale();
  const t = useTranslations("nav");
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();

  const [openOnPath, setOpenOnPath] = useState<string | null>(null);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const mobileOpen = openOnPath === pathname;

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
  }, [locale]);

  const navItems = [
    { href: "/", label: t("home") },
    { href: "/students", label: t("students") },
    { href: "/educators", label: t("educators") },
    { href: "/institutions", label: t("institutions") },
    { href: "/training", label: t("training") },
    { href: "/resources", label: t("resources") },
    { href: "/about", label: t("about") },
  ] as const;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenOnPath(null);
      }
    };
    if (mobileOpen) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const isRouteActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-3 z-50 px-3 pt-2.5 sm:px-5">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[60] focus:rounded-xl focus:bg-[#7C3AED] focus:px-4 focus:py-2.5 focus:text-sm focus:font-extrabold focus:text-white"
      >
        {t("skipToContent")}
      </a>

      <motion.div
        initial={prefersReducedMotion ? false : { y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        className="relative mx-auto flex h-16 max-w-7xl items-center justify-between overflow-hidden rounded-[20px] border-2 border-[#1A0B33]/12 bg-white/90 px-3.5 shadow-[0_14px_34px_-18px_rgba(26,11,51,0.28)] backdrop-blur-xl sm:px-5 lg:h-[70px]"
      >
        {/* Live Scroll Progress Bar at bottom edge of floating navbar */}
        {!prefersReducedMotion && (
          <motion.div
            aria-hidden="true"
            style={{ scaleX }}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] origin-left bg-[#7C3AED] rtl:origin-right"
          />
        )}

        {/* Rotated Mark + Brand Identity */}
        <Link
          href="/"
          dir="ltr"
          className="group inline-flex items-center gap-2.5 text-left"
        >
          <motion.span
            whileHover={
              prefersReducedMotion ? undefined : { rotate: 4, scale: 1.08 }
            }
            whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
            transition={{ type: "spring", stiffness: 400, damping: 16 }}
            className="grid h-10 w-10 -rotate-6 place-items-center rounded-[12px] border-2 border-[#1A0B33] bg-[#7C3AED] text-base font-black tracking-tight text-white shadow-[2px_2px_0_#1A0B33]"
          >
            YH.
          </motion.span>
          <span className="leading-none">
            <span className="block text-[15px] font-black tracking-tight text-[#1A0B33] sm:text-[17px]">
              YEHIA MOHAMMED
            </span>
            <small className="mt-1 block text-[9.5px] font-extrabold tracking-[0.18em] text-[#7C3AED] uppercase">
              AI IN EDUCATION
            </small>
          </span>
        </Link>

        {/* Desktop Links with Sliding Pill */}
        <nav
          aria-label="Primary"
          onMouseLeave={() => setHoveredHref(null)}
          className="hidden items-center gap-1 lg:flex"
        >
          {navItems.map((item) => {
            const active = isRouteActive(item.href);
            const isHighlighted =
              hoveredHref !== null ? hoveredHref === item.href : active;

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onMouseEnter={() => setHoveredHref(item.href)}
                className={cn(
                  "relative rounded-xl px-3.5 py-2 text-[14px] font-extrabold transition-colors",
                  active
                    ? "text-[#7C3AED]"
                    : "text-[#463A6B] hover:text-[#1A0B33]"
                )}
              >
                {isHighlighted && !prefersReducedMotion && (
                  <motion.span
                    layoutId="nav-sliding-pill"
                    aria-hidden="true"
                    transition={{
                      type: "spring",
                      stiffness: 380,
                      damping: 30,
                    }}
                    className={cn(
                      "absolute inset-0 -z-10 rounded-xl",
                      active
                        ? "border border-violet-200 bg-violet-50/90"
                        : "bg-slate-100/90"
                    )}
                  />
                )}
                <span className="relative z-10">{item.label}</span>
                {active && (
                  <motion.span
                    layoutId="nav-active-dot"
                    aria-hidden="true"
                    className="mx-auto mt-0.5 block h-1 w-4 rounded-full bg-[#7C3AED]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <LanguageSwitcher variant="light" />
          <motion.div
            whileHover={prefersReducedMotion ? undefined : { y: -2 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
          >
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 rounded-[13px] border-2 border-[#1A0B33] bg-[#7C3AED] px-4 py-2 text-sm font-extrabold text-white shadow-[3px_3px_0_#1A0B33] transition-shadow hover:bg-violet-700 hover:shadow-[5px_5px_0_#1A0B33]"
            >
              <span>{t("cta")}</span>
              <ArrowUpRight
                className="h-4 w-4 rtl:-scale-x-100"
                aria-hidden="true"
              />
            </Link>
          </motion.div>
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 lg:hidden">
          <LanguageSwitcher variant="light" />
          <motion.button
            type="button"
            whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
            onClick={() =>
              setOpenOnPath((prev) => (prev === pathname ? null : pathname))
            }
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileOpen ? t("closeMenu") : t("openMenu")}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#1A0B33] bg-white text-[#1A0B33] transition-colors hover:bg-[#F7F3FC]"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </motion.button>
        </div>
      </motion.div>

      {/* Animated Mobile Floating Sheet */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation-drawer"
            initial={{ opacity: 0, y: -14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className="mx-auto mt-2 max-w-7xl rounded-[22px] border-2 border-[#1A0B33] bg-white p-4 shadow-[6px_6px_0_#1A0B33] lg:hidden"
          >
            <nav aria-label="Mobile" className="flex flex-col gap-1">
              {navItems.map((item, idx) => {
                const active = isRouteActive(item.href);
                return (
                  <motion.div
                    key={item.href}
                    initial={{ opacity: 0, x: locale === "ar" ? 14 : -14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.035 }}
                  >
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setOpenOnPath(null)}
                      className={cn(
                        "flex items-center justify-between rounded-xl px-4 py-3 text-base font-extrabold transition-colors",
                        active
                          ? "bg-violet-50 text-[#7C3AED]"
                          : "text-[#1A0B33] hover:bg-[#F7F3FC]"
                      )}
                    >
                      <span>{item.label}</span>
                      {active && (
                        <span className="h-2.5 w-2.5 rounded-full bg-[#7C3AED]" />
                      )}
                    </Link>
                  </motion.div>
                );
              })}
            </nav>

            <div className="mt-3 border-t border-dashed border-[#E7DFF4] pt-3">
              <Link
                href="/contact"
                onClick={() => setOpenOnPath(null)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-[#1A0B33] bg-[#7C3AED] px-4 py-3.5 text-sm font-extrabold text-white shadow-[4px_4px_0_#1A0B33]"
              >
                <span>{t("cta")}</span>
                <ArrowUpRight
                  className="h-4 w-4 rtl:-scale-x-100"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
