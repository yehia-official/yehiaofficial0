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
          className="relative overflow-hidden rounded-[24px] border border-[#33264A] bg-[#1B1230] px-6 py-14 text-start text-white sm:px-12 sm:py-20"
        >
          <div className="relative z-10 max-w-3xl">
            <span
              dir="ltr"
              className="inline-flex items-center gap-2 border-b border-[#A98CCB] pb-2 text-[10px] font-extrabold tracking-[0.18em] text-[#D9C8F1] uppercase"
            >
              • {t("eyebrow")}
            </span>

            <h2 className="mt-6 max-w-[18ch] text-3xl leading-[1.12] font-semibold tracking-tight text-white sm:text-5xl">
              {t("title")}
            </h2>

            <p className="mt-5 max-w-2xl text-base leading-[1.85] font-medium text-[#D2C8DE] sm:text-lg">
              {t("description")}
            </p>

            <div className="mt-9 flex flex-col items-start gap-3 sm:flex-row">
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
