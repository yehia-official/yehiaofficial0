"use client";

import { useTranslations } from "next-intl";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, MessageSquare } from "lucide-react";
import { Link } from "@/i18n/routing";
import { MagneticWrap } from "@/components/ui/motion-primitives";

export function FinalCtaSection() {
  const t = useTranslations("finalCta");
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 28, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ type: "spring", stiffness: 200, damping: 22 }}
          className="relative overflow-hidden rounded-[34px] border-[3px] border-[#1A0B33] bg-[#7C3AED] px-6 py-14 text-center text-white shadow-[8px_8px_0_#1A0B33] sm:px-12 sm:py-20 sm:shadow-[10px_10px_0_#1A0B33]"
        >
          {/* Halftone Dot Texture Overlay */}
          <div
            aria-hidden="true"
            className="halftone-white pointer-events-none absolute inset-0 opacity-60 [mask-image:linear-gradient(110deg,#000,transparent_65%)]"
          />

          {/* Floating Kinetic Corner Chips */}
          <span
            aria-hidden="true"
            dir="ltr"
            className="animate-float-slow pointer-events-none absolute top-7 left-8 hidden -rotate-12 rounded-xl border-2 border-[#1A0B33] bg-white px-3 py-1.5 text-xs font-black text-[#1A0B33] shadow-[3px_3px_0_#1A0B33] md:inline-block"
          >
            ✦ PRACTICAL AI
          </span>
          <span
            aria-hidden="true"
            dir="ltr"
            className="animate-float-delayed pointer-events-none absolute right-8 bottom-7 hidden rotate-6 rounded-xl border-2 border-[#1A0B33] bg-[#1A0B33] px-3.5 py-1.5 text-xs font-black text-[#C4B5FD] md:inline-block"
          >
            YH. STUDIO
          </span>

          <div className="relative z-10 mx-auto max-w-3xl">
            <span
              dir="ltr"
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#1A0B33] bg-[#1A0B33] px-4 py-1 text-xs font-black tracking-wider text-white uppercase"
            >
              • {t("eyebrow")}
            </span>

            <h2 className="mt-5 text-3xl leading-[1.35] font-black tracking-tight text-white sm:text-5xl">
              {t("title")}
            </h2>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed font-semibold text-white/92 sm:text-lg">
              {t("description")}
            </p>

            <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <MagneticWrap className="w-full sm:w-auto">
                <Link
                  href="/institutions#inquiry"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#1A0B33] bg-[#1A0B33] px-7 py-4 text-base font-extrabold text-white shadow-[4px_4px_0_rgba(255,255,255,0.25)] transition-colors hover:bg-white hover:text-[#1A0B33] sm:w-auto"
                >
                  <span>{t("primaryCta")}</span>
                  <ArrowRight
                    className="h-4 w-4 rtl:rotate-180"
                    aria-hidden="true"
                  />
                </Link>
              </MagneticWrap>

              <MagneticWrap className="w-full sm:w-auto">
                <Link
                  href="/contact"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#1A0B33] bg-white px-7 py-4 text-base font-extrabold text-[#1A0B33] transition-colors hover:bg-[#1A0B33] hover:text-white sm:w-auto"
                >
                  <MessageSquare className="h-4 w-4" aria-hidden="true" />
                  <span>{t("secondaryCta")}</span>
                </Link>
              </MagneticWrap>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
